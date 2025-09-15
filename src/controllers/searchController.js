const Zest = require('../models/Zest');
const User = require('../models/user');

// Advanced search
exports.advancedSearch = async (req, res) => {
  try {
    const { q, type = 'zests', minLikes = 0, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    let results = [];
    let message = '';

    if (type === 'zests') {
      results = await Zest.find({
        content: { $regex: q, $options: 'i' },
        likesCount: { $gte: parseInt(minLikes) }
      })
      .populate('author', 'username name profilePic')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
      message = 'Advanced Zest search successful';
    } else if (type === 'users') {
      results = await User.find({
        $or: [
          { username: { $regex: q, $options: 'i' } },
          { name: { $regex: q, $options: 'i' } }
        ]
      })
      .select('username name profilePic bio followersCount followingCount')
      .skip(skip)
      .limit(parseInt(limit));
      message = 'Advanced User search successful';
    } else {
      return res.status(400).json({ message: 'Invalid search type' });
    }

    res.json({ message, data: results });
  } catch (error) {
    console.error('Advanced search error:', error);
    res.status(500).json({ message: 'Server error during advanced search' });
  }
};