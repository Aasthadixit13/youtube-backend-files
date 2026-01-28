// controllers/authController.js
import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9_]+$/;

export const signup = async (req, res) => {
  const { userName, channelName, email, password, about, profilePic } =
    req.body;

  // ... (your existing validations stay the same)

  try {
    const existingUser = await User.findOne({ $or: [{ email }, { userName }] });

    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(400).json({ message: 'Email is already in use' });
      }
      if (existingUser.userName === userName) {
        return res.status(400).json({ message: 'Username is already taken' });
      }
    }

    const finalChannelName =
      channelName?.trim() || `${userName.trim()}_channel`;

    const user = new User({
      userName: userName.trim(),
      channelName: finalChannelName,
      email: email.toLowerCase().trim(),
      password,
      about: about?.trim() || '',
      profilePic: profilePic || '',
    });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    await user.save();

    const payload = { user: { id: user.id } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    res.status(201).json({
      token,
      user: {
        _id: user.id,
        userName: user.userName,
        channelName: user.channelName,
        email: user.email,
        profilePic: user.profilePic,
      },
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const login = async (req, res) => {
  const { identifier, password } = req.body; // ← CHANGED: using "identifier"

  if (!identifier?.trim() || !password) {
    return res
      .status(400)
      .json({ message: 'Identifier and password are required' });
  }

  try {
    // Find user by username OR email
   const user = await User.findOne({
     $or: [
       { userName: new RegExp(`^${identifier}$`, 'i') },
       { email: identifier.toLowerCase().trim() },
     ],
   });

    if (!user) {
      return res
        .status(400)
        .json({ message: 'Invalid username/email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: 'Invalid username/email or password' });
    }

    const payload = { user: { id: user.id } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    res.json({
      token,
      user: {
        _id: user.id,
        userName: user.userName,
        channelName: user.channelName,
        email: user.email,
        profilePic: user.profilePic,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
