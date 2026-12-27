const express = require('express');
const {
  getFanOverview,
  getAdminOverview,
  updateUserRole,
  deleteUser,
} = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/fan', protect, authorize('FAN', 'ADMIN'), getFanOverview);
router.get('/admin', protect, authorize('ADMIN'), getAdminOverview);
router.patch('/admin/users/:id/role', protect, authorize('ADMIN'), updateUserRole);
router.delete('/admin/users/:id', protect, authorize('ADMIN'), deleteUser);

module.exports = router;
