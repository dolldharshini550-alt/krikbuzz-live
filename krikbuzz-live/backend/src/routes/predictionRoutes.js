const express = require('express');
const {
  getMatchPredictions,
  createPrediction,
  fetchLeaderboard,
} = require('../controllers/predictionController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/leaderboard', fetchLeaderboard);
router.get('/:matchId', protect, getMatchPredictions);
router.post('/', protect, createPrediction);

module.exports = router;
