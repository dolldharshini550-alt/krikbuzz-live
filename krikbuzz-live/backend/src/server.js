require('dotenv').config();
const http = require('http');
const app = require('./app');
const { connectDatabase } = require('./config/prisma');
const { initWebSocketServer } = require('./services/wsServer');
const { startDemoSimulator } = require('./services/demoSimulator');

const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || '0.0.0.0';

const startServer = async () => {
  try {
    await connectDatabase();
    const server = http.createServer(app);
    initWebSocketServer(server);

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(
          `Port ${PORT} is already in use. Stop the existing backend process (Get-NetTCPConnection -LocalPort ${PORT}) before starting another instance.`
        );
      } else {
        console.error('Server error:', err.message);
      }
      process.exit(1);
    });

    server.listen(PORT, HOST, async () => {
      console.log(`Krikbuzz Live API running on http://${HOST}:${PORT}`);
      await startDemoSimulator();
    });

    return server;
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
