const express = require('express');
const {
  getMatches,
  createMatch,
  updateMatch,
  deleteMatch,
  updateMatchStatus,
  getDemoStatus,
  startDemoMatch,
  stopDemoMatch,
  getLiveDemoScorecard,
  getMatchScorecard,
  getMissedBalls,
} = require('../controllers/matchController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getMatches);
router.get('/demo/live', getLiveDemoScorecard);
router.get('/demo/status', protect, authorize('ADMIN'), getDemoStatus);
router.post('/demo/start', protect, authorize('ADMIN'), startDemoMatch);
router.post('/demo/stop', protect, authorize('ADMIN'), stopDemoMatch);
router.get('/:id/scorecard', getMatchScorecard);
router.get('/:id/balls', getMissedBalls);
router.post('/', protect, authorize('ADMIN'), createMatch);
router.patch('/:id', protect, authorize('ADMIN'), updateMatch);
router.patch('/:id/status', protect, authorize('ADMIN'), updateMatchStatus);
router.delete('/:id', protect, authorize('ADMIN'), deleteMatch);

module.exports = router;
