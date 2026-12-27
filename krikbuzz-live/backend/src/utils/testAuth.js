require('dotenv').config();
const assert = require('assert');
const http = require('http');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_phase1_jwt_secret_at_least_32_chars';
process.env.JWT_EXPIRES_IN = '1d';
process.env.GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || 'test-google-client-id.apps.googleusercontent.com';

const app = require('../app');
const { prisma } = require('../config/prisma');
const googleAuthService = require('../services/googleAuthService');

const request = (baseUrl, path, { method = 'GET', body, token } = {}) => {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const req = http.request(url, { method, headers }, (res) => {
      let raw = '';
      res.on('data', (chunk) => {
        raw += chunk;
      });
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          data: raw ? JSON.parse(raw) : null,
        });
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
};

const run = async () => {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is required in .env to run SQLite authentication tests.');
    process.exit(1);
  }

  await prisma.$connect();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const testEmail = `fan_${Date.now()}@krikbuzz.live`;

  try {
    // 1. Health check
    const health = await request(baseUrl, '/api/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.status, 'ok');
    console.log('✓ GET /api/health');

    // 2. Successful signup (always FAN even if ADMIN is sent)
    const signup = await request(baseUrl, '/api/auth/signup', {
      method: 'POST',
      body: {
        name: 'Test Fan',
        email: testEmail,
        password: 'password123',
        confirmPassword: 'password123',
        role: 'ADMIN',
      },
    });
    assert.strictEqual(signup.status, 201);
    assert.strictEqual(signup.data.user.role, 'FAN');
    assert.strictEqual(signup.data.user.password, undefined);
    console.log('✓ POST /api/auth/signup (FAN enforced)');

    // 3. Duplicate email rejection
    const dup = await request(baseUrl, '/api/auth/signup', {
      method: 'POST',
      body: { name: 'Dup Fan', email: testEmail, password: 'password123' },
    });
    assert.strictEqual(dup.status, 409);
    console.log('✓ Duplicate email rejected (409)');

    // 4. Incorrect password rejection
    const badLogin = await request(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: testEmail, password: 'wrongpassword' },
    });
    assert.strictEqual(badLogin.status, 401);
    console.log('✓ Incorrect password rejected (401)');

    // 5. Successful login
    const login = await request(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: testEmail, password: 'password123' },
    });
    assert.strictEqual(login.status, 200);
    const fanToken = login.data.token;
    assert.ok(fanToken);
    console.log('✓ POST /api/auth/login (JWT issued)');

    // 6. Unauthorized access & JWT verification
    const unauth = await request(baseUrl, '/api/auth/me');
    assert.strictEqual(unauth.status, 401);

    const me = await request(baseUrl, '/api/auth/me', { token: fanToken });
    assert.strictEqual(me.status, 200);
    assert.strictEqual(me.data.user.email, testEmail);
    console.log('✓ Protected /api/auth/me & unauthorized rejection (401)');

    // 7. Expired token handling
    const expiredToken = jwt.sign(
      { sub: me.data.user.id, role: 'FAN' },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );
    const expiredRes = await request(baseUrl, '/api/auth/me', { token: expiredToken });
    assert.strictEqual(expiredRes.status, 401);
    console.log('✓ Expired token rejected (401)');

    // 8. Fan vs Admin authorization
    const fanDash = await request(baseUrl, '/api/dashboard/fan', { token: fanToken });
    assert.strictEqual(fanDash.status, 200);

    const adminDashAsFan = await request(baseUrl, '/api/dashboard/admin', { token: fanToken });
    assert.strictEqual(adminDashAsFan.status, 403);
    console.log('✓ Fan/Admin RBAC verified (403 on admin route for FAN)');

    // 9. Logout
    const logoutRes = await request(baseUrl, '/api/auth/logout', {
      method: 'POST',
      token: fanToken,
    });
    assert.strictEqual(logoutRes.status, 200);
    console.log('✓ POST /api/auth/logout');

    // 10. Google token validation (rejects invalid token)
    const googleBad = await request(baseUrl, '/api/auth/google', {
      method: 'POST',
      body: { idToken: 'invalid.google.token' },
    });
    assert.strictEqual(googleBad.status, 401);
    console.log('✓ Google OAuth invalid token rejected (401)');

    console.log('\nALL SQLITE AUTHENTICATION & RBAC TESTS PASSED!');
  } finally {
    await prisma.user.deleteMany({ where: { email: testEmail } });
    await new Promise((resolve) => server.close(resolve));
    await prisma.$disconnect();
  }
};

run().catch((err) => {
  console.error('Auth test suite failed:', err);
  process.exit(1);
});
