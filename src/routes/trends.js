const express = require('express');
const { getTrendsByPlace } = require('../controllers/trendsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/place/:woeid', protect, getTrendsByPlace);

module.exports = router;