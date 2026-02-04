const express = require('express');
const router = express.Router();
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const mongoose = require('mongoose');

// Create new conversation
router.post('/conversations', async (req, res) => {
  try {
    const { senderId, receiverId } = req.body;
    if (!senderId || !receiverId) {
      return res.status(400).json({ message: 'senderId and receiverId are required' });
    }
    if (!mongoose.Types.ObjectId.isValid(senderId) || !mongoose.Types.ObjectId.isValid(receiverId)) {
      return res.status(400).json({ message: 'Invalid senderId or receiverId' });
    }
    const existingConv = await Conversation.findOne({
      members: { $all: [senderId, receiverId] }
    }).populate('members', 'fullName username email');
    
    if (existingConv) return res.status(200).json(existingConv);

    const newConversation = new Conversation({
      members: [senderId, receiverId]
    });
    const savedConversation = await newConversation.save();
    const populatedConversation = await Conversation.findById(savedConversation._id)
      .populate('members', 'fullName username email');
    res.status(200).json(populatedConversation);
  } catch (err) {
    res.status(500).json(err);
  }
});

// Get conversations of a user
router.get('/conversations/:userId', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.userId)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }
    const conversation = await Conversation.find({
      members: { $in: [req.params.userId] }
    }).populate('members', 'fullName username email');
    res.status(200).json(conversation);
  } catch (err) {
    res.status(500).json(err);
  }
});

// Get conversation by id
router.get('/conversations/id/:conversationId', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.conversationId)) {
      return res.status(400).json({ message: 'Invalid conversation id' });
    }
    const conversation = await Conversation.findById(req.params.conversationId)
      .populate('members', 'fullName username email');
    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });
    res.status(200).json(conversation);
  } catch (err) {
    res.status(500).json(err);
  }
});

// Add message
router.post('/messages', async (req, res) => {
  const newMessage = new Message(req.body);
  try {
    const savedMessage = await newMessage.save();
    // Update last message in conversation
    await Conversation.findByIdAndUpdate(req.body.conversationId, {
      lastMessage: req.body.text,
      updatedAt: Date.now()
    });
    res.status(200).json(savedMessage);
  } catch (err) {
    res.status(500).json(err);
  }
});

// Get messages
router.get('/messages/:conversationId', async (req, res) => {
  try {
    const messages = await Message.find({
      conversationId: req.params.conversationId
    });
    res.status(200).json(messages);
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;
