const express = require('express');
const router = express.Router();
const { uploadConfigs } = require("../middleware/uploadMiddleware");
const {
  createChat,
  getChatByUser,
  getChatById,
  updateChat,
  markAsRead,
  updateMessageReaction,
  deleteChat,
  toggleChatStatus,
  updateOnline,
  deleteSingleMessage,
  getUserById,
  updateVoiceCalls
} = require('../controller/chatController');

router.post('/', createChat);
router.get('/:userId', getChatByUser);
router.get('/single/:chatId', getChatById);
router.put('/:chatId', updateChat);
router.put('/:chatId/read', markAsRead);
router.put('/:userId/online', updateOnline);
router.put('/:chatId/deletemsg', deleteSingleMessage);
router.patch('/:chatId/message/:messageIndex/reaction', updateMessageReaction);
router.delete('/:chatId', deleteChat);
router.patch('/:chatId/status', toggleChatStatus);
router.get('/user/:userId', getUserById);
router.put('/update/:chatId', updateVoiceCalls);

module.exports = router;