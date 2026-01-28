import Video from '../models/Video.js';
import Channel from '../models/Channel.js';

// Helper: Check if user has liked/disliked
const userHasAction = (array, userId) => array.some((id) => id.equals(userId));

export const uploadVideo = async (req, res) => {
  const { title, description, videoUrl, thumbnail, videoType, duration } =
    req.body;

  try {
    // Basic validation
    if (
      !title?.trim() ||
      !description?.trim() ||
      !videoUrl ||
      !thumbnail ||
      !videoType
    ) {
      return res
        .status(400)
        .json({ message: 'All required fields must be provided' });
    }

    const video = new Video({
      title: title.trim(),
      description: description.trim(),
      videoUrl,
      thumbnail,
      videoType,
      duration: Number(duration) || 0,
      user: req.user.id,
    });

    await video.save();

    // Optional: small increment on upload (placeholder)
    // In production, you might remove this and only count real views
    const userChannel = await Channel.findOne({ owner: req.user.id });
    if (userChannel) {
      userChannel.totalViews = (userChannel.totalViews || 0) + 1;
      await userChannel.save();
    }

    res.status(201).json({
      message: 'Video uploaded successfully',
      video,
    });
  } catch (err) {
    console.log("###############", err);
    console.error('Upload video error:', err);
    res.status(500).json({
      message: 'Server error while uploading video',
      error: err.message,
    });
  }
};

export const getAllVideos = async (req, res) => {
  try {
    const videos = await Video.find()
      .populate('user', 'channelName profilePic')
      .sort({ createdAt: -1 });
    res.json({ videos });
  } catch (err) {
    console.error('Get all videos error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getVideoById = async (req, res) => {
  try {
    const { id } = req.params;

    // 1️⃣ Find video by ID
    const video = await Video.findById(id).populate(
      'user',
      'channelName profilePic'
    );

    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    // 2️⃣ Increase video views
    video.views += 1;
    await video.save();

    // 3️⃣ Increase channel total views
    const channel = await Channel.findOne({ owner: video.user });
    if (channel) {
      channel.totalViews = (channel.totalViews || 0) + 1;
      await channel.save();
    }

    // 4️⃣ Send response
    res.status(200).json({ video });
  } catch (error) {
    console.error('Watch video error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
export const editVideo = async (req, res) => {
  try {
    const video = await Video.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!video) {
      return res
        .status(404)
        .json({ message: 'Video not found or not authorized' });
    }

    res.json({ video });
  } catch (err) {
    console.error('Edit video error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteVideo = async (req, res) => {
  try {
    const video = await Video.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!video) {
      return res
        .status(404)
        .json({ message: 'Video not found or not authorized' });
    }

    res.json({ message: 'Video deleted successfully' });
  } catch (err) {
    console.error('Delete video error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const likeVideo = async (req, res) => {
  const { type } = req.body;
  const action = type ? type.toLowerCase().trim() : null;

  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }

    const userId = req.user.id;

    if (action === 'like') {
      if (userHasAction(video.likes, userId)) {
        video.likes = video.likes.filter((id) => !id.equals(userId));
      } else {
        video.likes.push(userId);
        video.dislikes = video.dislikes.filter((id) => !id.equals(userId));
      }
    } else if (action === 'dislike') {
      if (userHasAction(video.dislikes, userId)) {
        video.dislikes = video.dislikes.filter((id) => !id.equals(userId));
      } else {
        video.dislikes.push(userId);
        video.likes = video.likes.filter((id) => !id.equals(userId));
      }
    } else {
      return res.status(400).json({
        message: 'Invalid action. Send "like" or "dislike" in type field',
      });
    }

    await video.save();

    res.json({
      likesCount: video.likes.length,
      dislikesCount: video.dislikes.length,
      userHasLiked: userHasAction(video.likes, userId),
      userHasDisliked: userHasAction(video.dislikes, userId),
    });
  } catch (err) {
    console.error('Like/Dislike error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getVideosByCategory = async (req, res) => {
  try {
    const { category } = req.query;

    if (!category || category.trim() === '') {
      return res
        .status(400)
        .json({ message: 'Category parameter is required' });
    }

    const videos = await Video.find({ videoType: category.trim() })
      .populate('user', 'channelName profilePic')
      .sort({ createdAt: -1 });

    res.json({ videos });
  } catch (err) {
    console.error('Category filter error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const searchVideos = async (req, res) => {
  const { q } = req.query;

  try {
    if (!q || q.trim().length < 1) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const videos = await Video.find({
      title: { $regex: q.trim(), $options: 'i' },
    }).populate('user', 'channelName profilePic');

    res.json({ videos });
  } catch (err) {
    console.error('Search videos error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};
