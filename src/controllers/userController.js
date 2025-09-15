const User = require('../models/user');
const Zest = require('../models/Zest');

// Get current authenticated user - FIXED VERSION
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate({
        path: 'followers',
        select: 'username name profilePic',
        options: { lean: true }
      })
      .populate({
        path: 'following', 
        select: 'username name profilePic',
        options: { lean: true }
      })
      .lean();

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Current user retrieved successfully',
      data: user
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ 
      message: 'Server error retrieving current user',
      error: error.message // Add this to see the actual error
    });
  }
};

// Get user profile by ID - FIXED VERSION
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -email')
      .populate({
        path: 'followers',
        select: 'username name profilePic',
        options: { lean: true }
      })
      .populate({
        path: 'following',
        select: 'username name profilePic', 
        options: { lean: true }
      })
      .lean();

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'User profile retrieved successfully',
      data: user
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      message: 'Server error retrieving user',
      error: error.message
    });
  }
};

// Search for users
exports.searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { name: { $regex: q, $options: 'i' } }
      ]
    }).select('username name profilePic').limit(10);

    res.json({
      message: 'Users found',
      data: users
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error searching for users' });
  }
};

// Update user profile
exports.updateUser = async (req, res) => {
  try {
    // Check if the user is updating their own profile
    if (req.params.id !== req.user.id) {
      return res.status(403).json({ message: 'You can only update your own profile' });
    }

    // Filter out fields that should not be updated
    const allowedUpdates = ['name', 'location', 'website', 'bio', 'profilePic', 'birthdate'];
    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const updatedUser = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true
    }).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      data: updatedUser
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
};

// Get user followers
exports.getUserFollowers = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const user = await User.findById(req.params.id)
      .populate({
        path: 'followers',
        select: 'username name profilePic bio followersCount followingCount',
        options: {
          skip: skip,
          limit: parseInt(limit),
          sort: { createdAt: -1 }
        }
      })
      .select('followers');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Followers retrieved successfully',
      data: user.followers
    });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({ message: 'Server error retrieving followers' });
  }
};

// Get user following
exports.getUserFollowing = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate({
        path: 'following',
        select: 'username name profilePic',
        options: { lean: true }
      })
      .select('following');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Following retrieved successfully',
      data: user.following
    });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ message: 'Server error retrieving following' });
  }
};

// Get user bookmarks
exports.getUserBookmarks = async (req, res) => {
  try {
    // For now, let's assume only the authenticated user can see their own bookmarks
    if (req.params.id !== req.user.id) {
      return res.status(403).json({ message: 'You can only view your own bookmarks' });
    }

    const user = await User.findById(req.params.id)
      .populate({
        path: 'bookmarks',
        // You can select which fields of the Zest to return
        select: 'content author likesCount retweetsCount createdAt',
        populate: {
          path: 'author',
          select: 'username name profilePic'
        }
      })
      .select('bookmarks');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Bookmarks retrieved successfully',
      data: user.bookmarks
    });
  } catch (error) {
    console.error('Get bookmarks error:', error);
    res.status(500).json({ message: 'Server error retrieving bookmarks' });
  }
};

// Get user's Zest metrics
exports.getUserZestMetrics = async (req, res) => {
  try {
    // Ensure user can only get their own metrics
    if (req.params.id !== req.user.id) {
      return res.status(403).json({ message: 'You can only view your own metrics' });
    }

    const days = parseInt(req.query.days || 7);
    const dateLimit = new Date();
    dateLimit.setDate(dateLimit.getDate() - days);

    const metrics = await Zest.aggregate([
      {
        $match: {
          author: req.user._id,
          createdAt: { $gte: dateLimit }
        }
      },
      {
        $group: {
          _id: null,
          totalZests: { $sum: 1 },
          totalImpressions: { $sum: '$engagementMetrics.impressions' },
          totalEngagements: { $sum: '$engagementMetrics.engagements' },
          totalLikes: { $sum: '$likesCount' },
          totalRetweets: { $sum: '$retweetsCount' },
          totalReplies: { $sum: '$repliesCount' }
        }
      },
      {
        $project: {
          _id: 0,
          totalZests: 1,
          totalImpressions: 1,
          totalEngagements: 1,
          totalLikes: 1,
          totalRetweets: 1,
          totalReplies: 1,
          engagementRate: {
            $cond: [
              { $eq: ['$totalImpressions', 0] },
              0,
              { $multiply: [{ $divide: ['$totalEngagements', '$totalImpressions'] }, 100] }
            ]
          }
        }
      }
    ]);

    res.json({
      message: `Metrics for the last ${days} days`,
      data: metrics[0] || {
        totalZests: 0,
        totalImpressions: 0,
        totalEngagements: 0,
        totalLikes: 0,
        totalRetweets: 0,
        totalReplies: 0,
        engagementRate: 0
      }
    });
  } catch (error) {
    console.error('Get Zest metrics error:', error);
    res.status(500).json({ message: 'Server error retrieving Zest metrics' });
  }
};