import express from 'express';
import { getUser, getUserVideos } from '../controllers/userController.js';

const router = express.Router();

router.get('/user/:id', getUser);
router.get('/userVideos/:id', getUserVideos);

export default router;
