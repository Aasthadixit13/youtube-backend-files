// controllers/channelController.js
import Channel from '../models/Channel.js';

export const subscribe = async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.channelId);
    if (!channel) return res.status(404).json({ message: 'Channel not found' });

    const userId = req.user.id;

    if (channel.subscribers.includes(userId)) {
      // Unsubscribe
      channel.subscribers = channel.subscribers.filter(
        (sub) => sub.toString() !== userId
      );
      await channel.save();
      return res.json({
        subscribed: false,
        subscribers: channel.subscribers.length,
      });
    } else {
      // Subscribe
      channel.subscribers.push(userId);
      await channel.save();
      return res.json({
        subscribed: true,
        subscribers: channel.subscribers.length,
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getChannel = async (req, res) => {
  try {
    const channel = await Channel.findOne({
      owner: req.params.userId,
    }).populate('owner', 'userName profilePic');

    if (!channel) return res.status(404).json({ message: 'Channel not found' });

    res.json({ channel });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
