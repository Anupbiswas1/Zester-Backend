const express = require('express');
const { protect } = require('../middleware/auth');
const {
  followUser,
  unfollowUser,
  sendMessage,
  getConversation,
  getInbox,
  getNotifications,
  markNotificationRead
} = require('../controllers/socialController');

const router = express.Router();

// Follow routes
router.post('/users/:id/follow', protect, followUser);
router.delete('/users/:id/unfollow', protect, unfollowUser);

// DM routes
router.post('/dms', protect, sendMessage);
router.get('/dms/inbox', protect, getInbox);
router.get('/dms/:conversation_id', protect, getConversation);

// Notification routes
router.get('/notifications', protect, getNotifications);
router.put('/notifications/:id/mark-read', protect, markNotificationRead);

module.exports = router;