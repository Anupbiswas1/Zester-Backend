const express = require('express');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  getTrends,
  advancedSearch
} = require('../controllers/trendsController');
const {
  getUserZestMetrics
} = require('../controllers/analyticsController');
const {
  uploadMedia,
  serveMedia
} = require('../controllers/mediaController');

const router = express.Router();

// Analytics
// router.get('/users/:id/tweets/metrics', protect, getUserZestMetrics);

// Trends & Search
// router.get('/trends/place/:woeid', getTrends);
// router.get('/search/advanced', advancedSearch);

// Media
// router.post('/media/upload', protect, upload.single('media'), uploadMedia);
// router.get('/uploads/:filename', serveMedia);

module.exports = router;