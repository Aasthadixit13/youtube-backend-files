import express from 'express';
import auth from '../middleware/auth.js';
import {
  uploadVideo,
  getAllVideos,
  getVideoById,
  editVideo,
  deleteVideo,
  likeVideo,
  searchVideos,
  getVideosByCategory,
} from '../controllers/videoController.js';

const router = express.Router();

// Protected routes
router.post('/', auth, uploadVideo);
router.put('/:id', auth, editVideo);
router.delete('/:id', auth, deleteVideo);
router.post('/:id/like', auth, likeVideo);

// Public routes (ORDER MATTERS!)
router.get('/search', searchVideos);
router.get('/category', getVideosByCategory);
router.get('/', getAllVideos);
router.get('/:id', getVideoById);

export default router;
