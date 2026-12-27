const express = require('express');
const { getChatMessages, postChatMessage } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/:matchId', protect, getChatMessages);
router.post('/:matchId', protect, postChatMessage);

module.exports = router;
