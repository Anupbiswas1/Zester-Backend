const express = require('express');
const { protect } = require('../middleware/auth');
const {
  likeZest,
  unlikeZest,
  getZestLikes,
  retweetZest,
  unretweetZest,
  getZestRetweeters,
  quoteZest,
  bookmarkZest,
  unbookmarkZest,
  getUserBookmarks
} = require('../controllers/interactionController');

const router = express.Router();

// Like routes
router.post('/:id/like', protect, likeZest);
router.delete('/:id/unlike', protect, unlikeZest);
router.get('/:id/likes', getZestLikes);

// Retweet routes
router.post('/:id/retweet', protect, retweetZest);
router.delete('/:id/unretweet', protect, unretweetZest);
router.get('/:id/retweeters', getZestRetweeters);

// Quote route
router.post('/:id/quote', protect, quoteZest);

// Bookmark routes (note: getUserBookmarks uses user ID, not zest ID)
router.post('/:id/bookmark', protect, bookmarkZest);
router.delete('/:id/unbookmark', protect, unbookmarkZest);

// This will be handled in users routes since it's user-specific
// router.get('/users/:id/bookmarks', getUserBookmarks);

module.exports = router;