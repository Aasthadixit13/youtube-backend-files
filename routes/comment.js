import express from 'express';
import auth from '../middleware/auth.js';
import {
  addComment,
  getComments,
  updateComment,
  deleteComment,
} from '../controllers/commentController.js';

const router = express.Router();

// Now under /api/comments/...
router.post('/', auth, addComment); // POST /api/comments
router.get('/:videoId', getComments); // GET /api/comments/:videoId
router.put('/:id', auth, updateComment); // PUT /api/comments/:id
router.delete('/:id', auth, deleteComment); // DELETE /api/comments/:id

export default router;
