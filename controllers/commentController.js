import Comment from '../models/Comment.js';

export const addComment = async (req, res) => {
  const { message, video } = req.body;
  try {
    const comment = new Comment({
      message,
      user: req.user.id,
      video,
    });
    await comment.save();

    const populated = await Comment.findById(comment._id).populate(
      'user',
      'userName profilePic'
    );
    res.json({ comment: populated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ video: req.params.videoId })
      .populate('user', 'userName profilePic')
      .sort({ createdAt: -1 });
    res.json({ comments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateComment = async (req, res) => {
  try {
    const comment = await Comment.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { message: req.body.message },
      { new: true }
    ).populate('user', 'userName profilePic');

    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    res.json({ comment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
