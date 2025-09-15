const express = require('express');
const { advancedSearch } = require('../controllers/searchController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/advanced', protect, advancedSearch);

module.exports = router;