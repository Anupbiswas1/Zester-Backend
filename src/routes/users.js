const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getUserById,
  getCurrentUser,
  
  updateUser,
  getUserFollowers,
  getUserFollowing,
  getUserBookmarks,
  getUserZestMetrics
} = require('../controllers/userController');

const router = express.Router();

// Protected routes (require authentication)
router.get('/me', protect, getCurrentUser);
router.put('/:id', protect, updateUser);
router.get('/:id/bookmarks', protect, getUserBookmarks);
router.get('/:id/tweets/metrics', protect, getUserZestMetrics);

// Public routes
router.get('/:id', getUserById);
router.get('/:id/followers', getUserFollowers);
router.get('/:id/following', getUserFollowing);

module.exports = router;