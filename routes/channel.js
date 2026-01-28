import express from 'express';
import auth from '../middleware/auth.js';
import Channel from '../models/Channel.js';
import User from '../models/User.js'; // ✅ REQUIRED to link channel to user

import { subscribe, getChannel } from '../controllers/channelController.js';

const router = express.Router();

// ======================================================
// Create a new channel (only after user is logged in)
// ======================================================
router.post('/', auth, async (req, res) => {
  const { channelName, description, channelBanner } = req.body;

  try {
    // Check if user already has a channel
    const existingChannel = await Channel.findOne({ owner: req.user.id });
    if (existingChannel) {
      return res.status(400).json({ message: 'You already have a channel' });
    }

    const channel = new Channel({
      owner: req.user.id,
      channelName,
      description: description || '',
      channelBanner: channelBanner || '',
    });

    // ✅ Save channel
    await channel.save();

    // ✅ IMPORTANT: link channel to user document
    await User.findByIdAndUpdate(req.user.id, {
      channel: channel._id,
    });

    res.status(201).json({
      message: 'Channel created successfully',
      channel,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ======================================================
// Get my channel (authenticated user's own channel)
// ======================================================
router.get('/my-channel', auth, async (req, res) => {
  try {
    const channel = await Channel.findOne({ owner: req.user.id });
    if (!channel) {
      return res.status(404).json({ message: 'Channel not found' });
    }
    res.json({ channel });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ======================================================
// Get channel by user ID (public profile view)
// ======================================================
router.get('/:userId', getChannel);

// ======================================================
// Subscribe / Unsubscribe channel
// ======================================================
router.put('/:channelId/subscribe', auth, subscribe);

export default router;
