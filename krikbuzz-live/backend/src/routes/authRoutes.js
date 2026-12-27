const express = require('express');
const { signup, login, googleAuth, getMe, updateProfile, logout } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/google', googleAuth);
router.get('/me', protect, getMe);
router.patch('/profile', protect, updateProfile);
router.post('/logout', protect, logout);

module.exports = router;
