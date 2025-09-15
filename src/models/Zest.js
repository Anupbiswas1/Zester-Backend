const mongoose = require('mongoose');
const validator = require('validator');

const zestSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Zest content is required'],
    maxlength: [280, 'Zest cannot exceed 280 characters'],
    trim: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  media: [{
    type: String, // URL to uploaded media
    validate: [validator.isURL, 'Please provide a valid URL']
  }],
  // Interactions
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  retweets: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  replies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Zest'
  }],
  // Metrics
  likesCount: {
    type: Number,
    default: 0
  },
  retweetsCount: {
    type: Number,
    default: 0
  },
  repliesCount: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  // Threading
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Zest',
    default: null
  },
  thread: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Zest',
    default: null
  },
  // Metadata
  hashtags: [{
    type: String,
    lowercase: true
  }],
  mentions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for better performance
zestSchema.index({ author: 1, createdAt: -1 });
zestSchema.index({ hashtags: 1 });
zestSchema.index({ mentions: 1 });

// Virtual for engagement score (for sorting)
zestSchema.virtual('engagementScore').get(function() {
  return this.likesCount + (this.retweetsCount * 2) + this.repliesCount;
});

// Middleware to extract hashtags and mentions
zestSchema.pre('save', function(next) {
  if (this.isModified('content')) {
    // Extract hashtags
    this.hashtags = this.content.match(/#\w+/g)?.map(tag => tag.slice(1).toLowerCase()) || [];
    
    // Extract mentions (we'll handle user lookup in controller)
    this.mentions = [];
    const mentionMatches = this.content.match(/@\w+/g) || [];
    // Note: We'll need to lookup user IDs in the controller
  }
  next();
});

// Update counts when interactions change
zestSchema.pre('save', function(next) {
  if (this.isModified('likes')) {
    this.likesCount = this.likes.length;
  }
  if (this.isModified('retweets')) {
    this.retweetsCount = this.retweets.length;
  }
  if (this.isModified('replies')) {
    this.repliesCount = this.replies.length;
  }
  next();
});

// Add method to update engagement metrics
zestSchema.methods.updateEngagement = function() {
  this.engagementMetrics.engagements = this.likesCount + this.retweetsCount + this.repliesCount;
  this.engagementMetrics.engagementRate = this.views > 0 
    ? (this.engagementMetrics.engagements / this.views) * 100 
    : 0;
};

module.exports = mongoose.model('Zest', zestSchema);