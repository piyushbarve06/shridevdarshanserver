const mongoose = require('mongoose');

const statusTitleSchema = new mongoose.Schema(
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
    titles: [
      {
        languageId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'statusLanguage',
        },
        languageName: {
          type: String,
          required: true,
        },
        title: {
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

const StatusTitle = mongoose.model('statusTitle', statusTitleSchema);
module.exports = StatusTitle;