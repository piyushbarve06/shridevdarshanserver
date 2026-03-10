const mongoose = require('mongoose');

const statusTagSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
    },
    statusName: {
      type: String,
      required: true,
      minlength: 2,
    },
    tags: [
      {
        languageId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'statusLanguage',
        },
        languageName: {
          type: String,
          required: true,
        },
        tag: {
          type: String,
          required: true,
          minlength: 2,
        },
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const StatusTag = mongoose.model('statusTag', statusTagSchema);
module.exports = StatusTag;