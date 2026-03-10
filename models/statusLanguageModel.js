const mongoose = require('mongoose');

const statusLanguageSchema = new mongoose.Schema(
  {
    uid: {
      type: String,
      required: true,
    },
    languageName: {
      type: String,
      required: true,
      minlength: 2,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const StatusLanguage = mongoose.model('statusLanguage', statusLanguageSchema);
module.exports = StatusLanguage;