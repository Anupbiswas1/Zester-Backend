const express = require('express');
const { protect } = require('../middleware/auth');
const {
  createZest,
  getZest,
  deleteZest,
  getHomeTimeline,
  getUserTimeline,
  searchZests
} = require('../controllers/zestController');

const router = express.Router();

// Protected routes
router.post('/', protect, createZest);
router.delete('/:id', protect, deleteZest);
router.get('/home', protect, getHomeTimeline);

// Public routes
router.get('/search', searchZests);
router.get('/user/:id', getUserTimeline);
router.get('/:id', getZest);


module.exports = router;