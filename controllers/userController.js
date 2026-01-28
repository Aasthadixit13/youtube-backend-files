// controllers/userController.js
import User from '../models/User.js';
import Video from '../models/Video.js';

export const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    console.error(err); // ← added console.log for better debugging (optional but recommended)
    res.status(500).json({ message: 'Server error' });
  }
};

export const getUserVideos = async (req, res) => {
  try {
    const videos = await Video.find({ user: req.params.id }).sort({
      createdAt: -1,
    });
    res.json({ videos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
