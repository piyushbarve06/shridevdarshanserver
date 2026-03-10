const mongoose = require('mongoose');

const storySchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: false,
      unique: true
    },
    storyname: {
      type: String,
      required: false,
    },
    storynameHindi: {
      type: String,
      required: false,
    },
    youtubeLink: {
      type: String,
      required: false,
    },
    storyimages: {
      type: Array,
      required: false,
    }
  },
  {
    timestamps: true,
  }
);

const stories = mongoose.model('story', storySchema);
module.exports = stories;
