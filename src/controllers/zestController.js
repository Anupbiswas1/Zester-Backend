const Zest = require('../models/Zest');
const User = require('../models/user');

// Create a new Zest
exports.createZest = async (req, res) => {
  try {
    const { content, replyTo, thread } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: 'Zest content cannot be empty' });
    }

    // Check if replying to exists
    if (replyTo) {
      const parentZest = await Zest.findById(replyTo);
      if (!parentZest) {
        return res.status(404).json({ message: 'Parent zest not found' });
      }
    }

    const zest = await Zest.create({
      content: content.trim(),
      author: req.user._id,
      replyTo: replyTo || null,
      thread: thread || null
    });

    // Populate author info
    await zest.populate('author', 'username name profilePic');

    res.status(201).json({
      message: 'Zest created successfully!',
      data: zest
    });
  } catch (error) {
    console.error('Create zest error:', error);
    res.status(500).json({ message: 'Server error creating zest' });
  }
};

// Get single Zest
exports.getZest = async (req, res) => {
  try {
    const zest = await Zest.findById(req.params.id)
      .populate('author', 'username name profilePic')
      .populate('likes', 'username name profilePic')
      .populate('retweets', 'username name profilePic')
      .populate({
        path: 'replies',
        populate: {
          path: 'author',
          select: 'username name profilePic'
        }
      });

    if (!zest || zest.isDeleted) {
      return res.status(404).json({ message: 'Zest not found' });
    }

    // Increment view count
    zest.views += 1;
    await zest.save();

    res.json({
      message: 'Zest retrieved successfully',
      data: zest
    });
  } catch (error) {
    console.error('Get zest error:', error);
    res.status(500).json({ message: 'Server error retrieving zest' });
  }
};

// Delete Zest
exports.deleteZest = async (req, res) => {
  try {
    const zest = await Zest.findById(req.params.id);

    if (!zest) {
      return res.status(404).json({ message: 'Zest not found' });
    }

    // Check ownership
    if (zest.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this zest' });
    }

    // Soft delete
    zest.isDeleted = true;
    await zest.save();

    res.json({ message: 'Zest deleted successfully' });
  } catch (error) {
    console.error('Delete zest error:', error);
    res.status(500).json({ message: 'Server error deleting zest' });
  }
};

// Get home timeline (Zests from followed users)
exports.getHomeTimeline = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const currentUser = await User.findById(req.user._id);
    const followingIds = [...currentUser.following, req.user._id]; // Include own zests

    const zests = await Zest.find({
      author: { $in: followingIds },
      isDeleted: false,
      replyTo: null // Exclude replies from timeline
    })
    .populate('author', 'username name profilePic')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    res.json({
      message: 'Home timeline retrieved successfully',
      data: zests
    });
  } catch (error) {
    console.error('Home timeline error:', error);
    res.status(500).json({ message: 'Server error retrieving timeline' });
  }
};

// Get user's Zest timeline
exports.getUserTimeline = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const zests = await Zest.find({
      author: req.params.id,
      isDeleted: false,
      replyTo: null // Exclude replies from main timeline
    })
    .populate('author', 'username name profilePic')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    res.json({
      message: 'User timeline retrieved successfully',
      data: zests
    });
  } catch (error) {
    console.error('User timeline error:', error);
    res.status(500).json({ message: 'Server error retrieving user timeline' });
  }
};

// Search Zests
exports.searchZests = async (req, res) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const searchRegex = new RegExp(q, 'i');

    const zests = await Zest.find({
      content: searchRegex,
      isDeleted: false
    })
    .populate('author', 'username name profilePic')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    res.json({
      message: 'Zests retrieved successfully',
      data: zests
    });
  } catch (error) {
    console.error('Search zests error:', error);
    res.status(500).json({ message: 'Server error searching zests' });
  }
};