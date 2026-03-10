const mongoose = require('mongoose');

const useractivitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
    },
    chatDelete: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chat',
    },
    chatOnline: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
  }
);

const userActivity = mongoose.model('useractivity', useractivitySchema);
module.exports = userActivity;
