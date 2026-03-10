const mongoose = require('mongoose');

const chatUserSchema = new mongoose.Schema({
  messageType: {
    type: String,
    enum: ['text', 'image', 'file', 'voice', 'voicecall', 'videocall', 'media'],
    required: true,
  },
  message: {
    type: String,
  },
  files: [String],
  voiceRecords: String,
  emojis: [String],
  whoSend: {
    type: String,
    required: true,
  },
  unreadUserOne: {
    type: Boolean,
  },
  unreadUserTwo: {
    type: Boolean,
  },
}, { timestamps: true });

const chatSchema = new mongoose.Schema(
  {
    useroneId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: true,
    },
    usertwoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: true,
    },
    message: [chatUserSchema],
    lastmessage: {
      type: String,
    },
    unread: {
      type: String,
    },
    unreadCountUserOne: {
      type: Number,
      default: 0
    },
    unreadCountUserTwo: {
      type: Number,
      default: 0
    },
    voiceCallFromUserOne: {
      callStatus: {
        type: String,
        enum: ['missed', 'received', 'attended', 'cancel', 'incoming', 'outgoing'],
      },
      isMuted: {
        type: Boolean
      },
      isSpeaking: {
        type: Boolean
      },
      isvoicecall: {
        type: Boolean
      },
      callTiming: Number, // duration in seconds
    },
    voiceCallFromUserTwo: {
      callStatus: {
        type: String,
        enum: ['missed', 'received', 'attended', 'cancel', 'incoming', 'outgoing'],
      },
      isMuted: {
        type: Boolean
      },
      isSpeaking: {
        type: Boolean
      },
      isvoicecall: {
        type: Boolean
      },
      callTiming: Number, // duration in seconds
    },
    videoCall: {
      callStatus: {
        type: String,
        enum: ['missed', 'received', 'attended'],
      },
      isMuted: {
        type: Boolean
      },
      isSpeaking: {
        type: Boolean
      },
      isVideoEnable: {
        type: Boolean
      },
      callTiming: Number,
    },
    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

chatSchema.index({ userId: 1, acharyaId: 1 });

const Chat = mongoose.model('Chat', chatSchema);

module.exports = Chat;
