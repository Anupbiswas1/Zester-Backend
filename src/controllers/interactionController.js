const Zest = require('../models/Zest');
const User = require('../models/user');

// Like a Zest
exports.likeZest = async (req, res) => {
  try {
    const zest = await Zest.findById(req.params.id);
    
    if (!zest || zest.isDeleted) {
      return res.status(404).json({ message: 'Zest not found' });
    }

    // Check if already liked
    if (zest.likes.includes(req.user._id)) {
      return res.status(400).json({ message: 'Zest already liked' });
    }

    // Add like
    zest.likes.push(req.user._id);
    await zest.save();

    res.json({ 
      message: 'Zest liked successfully!',
      data: { likesCount: zest.likesCount }
    });
  } catch (error) {
    console.error('Like zest error:', error);
    res.status(500).json({ message: 'Server error liking zest' });
  }
};

// Unlike a Zest
exports.unlikeZest = async (req, res) => {
  try {
    const zest = await Zest.findById(req.params.id);
    
    if (!zest || zest.isDeleted) {
      return res.status(404).json({ message: 'Zest not found' });
    }

    // Remove like
    zest.likes = zest.likes.filter(
      userId => userId.toString() !== req.user._id.toString()
    );
    await zest.save();

    res.json({ 
      message: 'Zest unliked successfully',
      data: { likesCount: zest.likesCount }
    });
  } catch (error) {
    console.error('Unlike zest error:', error);
    res.status(500).json({ message: 'Server error unliking zest' });
  }
};

// Get users who liked a Zest
exports.getZestLikes = async (req, res) => {
  try {
    const zest = await Zest.findById(req.params.id)
      .populate('likes', 'username name profilePic');
    
    if (!zest || zest.isDeleted) {
      return res.status(404).json({ message: 'Zest not found' });
    }

    res.json({
      message: 'Likes retrieved successfully',
      data: zest.likes
    });
  } catch (error) {
    console.error('Get likes error:', error);
    res.status(500).json({ message: 'Server error retrieving likes' });
  }
};

// Retweet a Zest
exports.retweetZest = async (req, res) => {
  try {
    const zest = await Zest.findById(req.params.id);
    
    if (!zest || zest.isDeleted) {
      return res.status(404).json({ message: 'Zest not found' });
    }

    // Check if already retweeted
    if (zest.retweets.includes(req.user._id)) {
      return res.status(400).json({ message: 'Zest already retweeted' });
    }

    // Add retweet
    zest.retweets.push(req.user._id);
    await zest.save();

    res.json({ 
      message: 'Zest retweeted successfully!',
      data: { retweetsCount: zest.retweetsCount }
    });
  } catch (error) {
    console.error('Retweet zest error:', error);
    res.status(500).json({ message: 'Server error retweeting zest' });
  }
};

// Undo retweet
exports.unretweetZest = async (req, res) => {
  try {
    const zest = await Zest.findById(req.params.id);
    
    if (!zest || zest.isDeleted) {
      return res.status(404).json({ message: 'Zest not found' });
    }

    // Remove retweet
    zest.retweets = zest.retweets.filter(
      userId => userId.toString() !== req.user._id.toString()
    );
    await zest.save();

    res.json({ 
      message: 'Retweet removed successfully',
      data: { retweetsCount: zest.retweetsCount }
    });
  } catch (error) {
    console.error('Unretweet zest error:', error);
    res.status(500).json({ message: 'Server error removing retweet' });
  }
};

// Get users who retweeted a Zest
exports.getZestRetweeters = async (req, res) => {
  try {
    const zest = await Zest.findById(req.params.id)
      .populate('retweets', 'username name profilePic');
    
    if (!zest || zest.isDeleted) {
      return res.status(404).json({ message: 'Zest not found' });
    }

    res.json({
      message: 'Retweeters retrieved successfully',
      data: zest.retweets
    });
  } catch (error) {
    console.error('Get retweeters error:', error);
    res.status(500).json({ message: 'Server error retrieving retweeters' });
  }
};

// Quote a Zest (create new zest that quotes another)
exports.quoteZest = async (req, res) => {
  try {
    const { content } = req.body;
    const originalZest = await Zest.findById(req.params.id);
    
    if (!originalZest || originalZest.isDeleted) {
      return res.status(404).json({ message: 'Original zest not found' });
    }

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: 'Quote content cannot be empty' });
    }

    // Create new zest that references the original
    const quoteZest = await Zest.create({
      content: content.trim(),
      author: req.user._id,
      replyTo: req.params.id, // Treat quote as a special reply
      isQuote: true
    });

    await quoteZest.populate('author', 'username name profilePic');

    res.status(201).json({
      message: 'Zest quoted successfully!',
      data: quoteZest
    });
  } catch (error) {
    console.error('Quote zest error:', error);
    res.status(500).json({ message: 'Server error quoting zest' });
  }
};

// Bookmark a Zest
exports.bookmarkZest = async (req, res) => {
  try {
    const zest = await Zest.findById(req.params.id);
    
    if (!zest || zest.isDeleted) {
      return res.status(404).json({ message: 'Zest not found' });
    }

    const user = await User.findById(req.user._id);

    // Check if already bookmarked
    if (user.bookmarks.includes(req.params.id)) {
      return res.status(400).json({ message: 'Zest already bookmarked' });
    }

    // Add bookmark
    user.bookmarks.push(req.params.id);
    await user.save();

    res.json({ message: 'Zest bookmarked successfully!' });
  } catch (error) {
    console.error('Bookmark zest error:', error);
    res.status(500).json({ message: 'Server error bookmarking zest' });
  }
};

// Remove bookmark
exports.unbookmarkZest = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    // Remove bookmark
    user.bookmarks = user.bookmarks.filter(
      zestId => zestId.toString() !== req.params.id
    );
    await user.save();

    res.json({ message: 'Bookmark removed successfully' });
  } catch (error) {
    console.error('Unbookmark zest error:', error);
    res.status(500).json({ message: 'Server error removing bookmark' });
  }
};

// Get user's bookmarked Zests
exports.getUserBookmarks = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .populate({
        path: 'bookmarks',
        populate: {
          path: 'author',
          select: 'username name profilePic'
        }
      });

    res.json({
      message: 'Bookmarks retrieved successfully',
      data: user.bookmarks
    });
  } catch (error) {
    console.error('Get bookmarks error:', error);
    res.status(500).json({ message: 'Server error retrieving bookmarks' });
  }
};