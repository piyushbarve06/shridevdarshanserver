const ChatModel = require('../models/chatModel');
const userModel = require('../models/userModel');
const userActivityModel = require('../models/userActivity');

const createChat = async (req, res) => {
  try {
    const { useroneId, usertwoId, lastmessage, voicecall, usertype } = req.body;

    // ✅ validation
    if (!useroneId || !usertwoId) {
      return res.status(400).json({
        status: "error",
        message: "Both user IDs are required",
      });
    }

    // ✅ Check chat in both directions
    let chat = await ChatModel.findOne({
      $or: [
        { useroneId, usertwoId },
        { useroneId: usertwoId, usertwoId: useroneId },
      ],
    });

    // ✅ If chat does not exist → create new
    if (!chat) {
      chat = new ChatModel({
        useroneId,
        usertwoId,
        lastmessage: lastmessage?.trim() || "",
        messages: [],
        unread: usertwoId, // ensure this matches schema
      });

      await chat.save();

      await userModel.findByIdAndUpdate(useroneId, {
        $addToSet: { chatIds: chat._id },
      });

      await userModel.findByIdAndUpdate(usertwoId, {
        $addToSet: { chatIds: chat._id },
      });

      return res.status(201).json({
        status: "success",
        data: chat,
        message: "Chat created",
      });
    }

    // ✅ Handle voice call update
    if (voicecall) {
      if (usertype === "userone") {
        chat.voiceCallFromUserOne.isvoicecall = true;
        chat.voiceCallFromUserTwo.isvoicecall = true;
        chat.voiceCallFromUserOne.callStatus = "outgoing";
        chat.voiceCallFromUserTwo.callStatus = "incoming";
      } else if (usertype === "usertwo") {
        chat.voiceCallFromUserTwo.isvoicecall = true;
        chat.voiceCallFromUserOne.isvoicecall = true;
        chat.voiceCallFromUserTwo.callStatus = "outgoing";
        chat.voiceCallFromUserOne.callStatus = "incoming";
      }

      await chat.save(); // 🔥 IMPORTANT
    }

    return res.status(200).json({
      status: "success",
      data: chat,
      message: "Chat already exists",
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

const getChatByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        status: "error",
        message: "User ID is required",
      });
    }

    // 1️⃣ Get user
    const user = await userModel.findById(userId);

    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    // 2️⃣ Fetch chats
    const chats = await ChatModel.find({
      _id: { $in: user.chatIds },
    })
      .select(
        "useroneId usertwoId lastmessage unread updatedAt unreadCountUserOne unreadCountUserTwo"
      )
      .populate("useroneId", "username profileImage mobile")
      .populate("usertwoId", "username profileImage mobile")
      .sort({ updatedAt: -1 })
      .lean(); // ⚡ faster

    if (!chats.length) {
      return res.status(404).json({
        status: "error",
        message: "No chats found",
      });
    }

    // ✅ 3️⃣ collect all userIds
    const userIds = [];

    chats.forEach(chat => {
      if (chat.useroneId?._id) userIds.push(chat.useroneId._id);
      if (chat.usertwoId?._id) userIds.push(chat.usertwoId._id);
    });

    // ✅ 4️⃣ get online users in ONE query
    const activities = await userActivityModel.find({
      userId: { $in: userIds },
      chatOnline: true,
    }).select("userId chatOnline");

    // ✅ 5️⃣ make lookup map
    const onlineMap = new Map();
    activities.forEach(act => {
      onlineMap.set(act.userId.toString(), true);
    });

    // ✅ 6️⃣ process chats
    let chatUnreadCount = 0;

    for (const chat of chats) {
      const userOneId = chat.useroneId?._id?.toString();
      const userTwoId = chat.usertwoId?._id?.toString();

      if (userId === userOneId) {
        chatUnreadCount += chat.unreadCountUserOne || 0;
        chat.otherUserOnline = onlineMap.get(userTwoId) || false;
      } 
      else if (userId === userTwoId) {
        chatUnreadCount += chat.unreadCountUserTwo || 0;
        chat.otherUserOnline = onlineMap.get(userOneId) || false;
      }
    }

    return res.status(200).json({
      status: "success",
      data: chats,
      unreadcount: chatUnreadCount,
    });

  } catch (error) {
    console.error("Error fetching chat:", error);
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch chat",
      errorDetails: error.message,
    });
  }
};

const getChatById = async (req, res) => {
  try {
    const { chatId } = req.params;

    if (!chatId) {
      return res.status(400).json({
        status: "error",
        message: "Chat ID is required",
      });
    }

    const Chat = await ChatModel.findById(chatId)
      .populate("useroneId", "username profileImage mobile")
      .populate("usertwoId", "username profileImage mobile")
      .lean();

    if (!Chat) {
      return res.status(404).json({
        status: "error",
        message: "Chat not found",
      });
    }

    // ✅ one query for both users
    const activities = await userActivityModel.find({
      userId: { $in: [Chat.useroneId._id, Chat.usertwoId._id] },
      chatOnline: true,
    }).select("userId");

    const onlineSet = new Set(
      activities.map(a => a.userId.toString())
    );

    Chat.isuseroneonline = onlineSet.has(Chat.useroneId._id.toString());
    Chat.isusertwoonline = onlineSet.has(Chat.usertwoId._id.toString());

    return res.status(200).json({
      status: "success",
      data: Chat,
    });

  } catch (error) {
    console.error("Error fetching chat:", error);
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch chat",
      errorDetails: error.message,
    });
  }
};

const updateChat = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { newMessage, lastmessage, userId } = req.body;

    const chat = await ChatModel.findById(chatId)
    .populate("useroneId", "username profileImage mobile")
    .populate("usertwoId", "username profileImage mobile");
    if (!chat) return res.status(404).json({ message: 'Chat not found' });

    // Add message
    chat.message.push({
      ...newMessage
    });

    if(newMessage.unreadUserOne){
      chat.unreadCountUserOne = chat.unreadCountUserOne + 1
    }

    if(newMessage.unreadUserTwo){
      chat.unreadCountUserTwo = chat.unreadCountUserTwo + 1
    }
    
    // 2. CRITICAL FIX: Update lastmessage and set unread to true
    chat.lastmessage = lastmessage?lastmessage:"Attechment";
    chat.unread = userId
    
    // Save triggers 'updatedAt' which we use for "time ago"
    await chat.save();

    return res.status(200).json({ status: 'success', data: chat });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: error.message });
  }
};

const deleteSingleMessage = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { msgId } = req.body;    

    if (!msgId) {
      return res.status(400).json({
        status: "error",
        message: "msgId is required",
      });
    }

    const chat = await ChatModel.findById(chatId);
    if (!chat) {
      return res.status(404).json({
        status: "error",
        message: "Chat not found",
      });
    }

    // ✅ properly remove message
    chat.message = chat.message.filter(
      (msg) => msg._id.toString() !== msgId.toString()
    );

    await chat.save();

    return res.status(200).json({
      status: "success",
      data: chat,
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

const updateMessageReaction = async (req, res) => {
  try {
    const { chatId, messageIndex } = req.params;
    const { reactions } = req.body;

    if (!chatId || messageIndex === undefined) {
      return res.status(400).json({
        status: 'error',
        message: 'Chat ID and message index are required'
      });
    }

    const chat = await ChatModel.findOne({
      _id: chatId,
      isDeleted: false
    });

    if (!chat) {
      return res.status(404).json({
        status: 'error',
        message: 'Chat not found'
      });
    }

    const msgIndex = parseInt(messageIndex);
    if (msgIndex < 0 || msgIndex >= chat.messages.length) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid message index'
      });
    }

    chat.messages[msgIndex].reactions = reactions || [];
    await chat.save();

    return res.status(200).json({
      status: 'success',
      message: 'Reaction updated successfully',
      data: chat
    });
  } catch (error) {
    console.error('Error updating reaction:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to update reaction',
      errorDetails: error.message
    });
  }
};

const deleteChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    if (!chatId) {
      return res.status(400).json({
        status: 'error',
        message: 'Chat ID is required'
      });
    }

    const chat = await ChatModel.findOne({
      _id: chatId,
      isDeleted: false
    });

    if (!chat) {
      return res.status(404).json({
        status: 'error',
        message: 'Chat not found'
      });
    }

    chat.isDeleted = true;
    await chat.save();

    return res.status(200).json({
      status: 'success',
      message: 'Chat deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting chat:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to delete chat',
      errorDetails: error.message
    });
  }
};

const toggleChatStatus = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { isActive } = req.body;

    if (!chatId) {
      return res.status(400).json({
        status: 'error',
        message: 'Chat ID is required'
      });
    }

    if (isActive === undefined) {
      return res.status(400).json({
        status: 'error',
        message: 'isActive status is required'
      });
    }

    const chat = await ChatModel.findOne({
      _id: chatId,
      isDeleted: false
    });

    if (!chat) {
      return res.status(404).json({
        status: 'error',
        message: 'Chat not found'
      });
    }

    chat.isActive = isActive;
    await chat.save();

    return res.status(200).json({
      status: 'success',
      message: `Chat ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: chat
    });
  } catch (error) {
    console.error('Error toggling chat status:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to toggle chat status',
      errorDetails: error.message
    });
  }
};

const markAsRead = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { usertype } = req.body;
    let usertypeis = '';
    if(usertype == 'userone'){
      usertypeis = { unreadCountUserOne: 0 };
    }else if(usertype == 'usertwo'){
      usertypeis = { unreadCountUserTwo: 0 }
    }
    await ChatModel.findByIdAndUpdate(chatId, usertypeis);
    return res.status(200).json({ status: 'success', message: 'Chat marked as read' });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: error.message });
  }
};

const updateOnline = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isonline } = req.body;

    if (!userId) {
      return res.status(400).json({
        status: "error",
        message: "User ID is required",
      });
    }

    // ✅ use findOne
    let activity = await userActivityModel.findOne({ userId });

    if (!activity) {
      // ✅ create new
      activity = new userActivityModel({
        userId,
        chatOnline: isonline,
      });
    } else {
      // ✅ update existing
      activity.chatOnline = isonline;
    }

    await activity.save();

    return res.status(200).json({
      status: "success",
      message: "User online status updated successfully",
    });

  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        status: "error",
        message: "User ID is required",
      });
    }

    const user = await userModel.findById(userId);

    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    return res.status(200).json({
      status: "success",
      data: user,
    });

  } catch (error) {
    console.error("Error fetching user:", error);
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch user",
      errorDetails: error.message,
    });
  }
};

const updateVoiceCalls = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { newMessage, newUpdates, usertype, voicecall, muting } = req.body;

    const chat = await ChatModel.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    // ✅ handle voice call updates
    if (voicecall === true) {
      // push message only when not muted
      if (muting !== true && newMessage) {
        chat.message.push({ ...newMessage });
        chat.lastmessage = newMessage?.message || "voice message";
      }

      // update voice call state
      if (usertype === "userone") {
        chat.voiceCallFromUserOne = {
          ...chat.voiceCallFromUserOne,
          ...newUpdates,
        };
      } else {
        chat.voiceCallFromUserTwo = {
          ...chat.voiceCallFromUserTwo,
          ...newUpdates,
        };
      }

      await chat.save();
    }

    return res.status(200).json({
      status: "success",
      data: chat,
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};


module.exports = {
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
};