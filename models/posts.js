const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: false,
      unique: true
    },
    title: {
      type: String,
      required: false,
    },
    subtitle: {
      type: String,
      required: false,
    },
    titlehindi: {
      type: String,
      required: false,
    },
    subtitlehindi: {
      type: String,
      required: false,
    },
    postimages: {
      type: Array,
      required: false,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'categories',
      required: false
    },
    categoryName: {
      type: String,
      required: false
    }
  },
  {
    timestamps: true,
  }
);

const postings = mongoose.model('posts', postSchema);
module.exports = postings;
