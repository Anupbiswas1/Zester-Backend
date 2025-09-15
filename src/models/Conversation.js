const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  unreadCount: {
    type: Number,
    default: 0
  },
  isGroup: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Ensure only unique pairs of participants for 1-on-1 conversations
conversationSchema.index({ participants: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Conversation', conversationSchema);