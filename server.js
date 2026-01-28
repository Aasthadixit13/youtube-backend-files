import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

import authRoutes from './routes/auth.js';
import videoRoutes from './routes/video.js';
import commentRoutes from './routes/comment.js';
import userRoutes from './routes/user.js';
import channelRoutes from './routes/channel.js';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes - each has its own clear prefix (no conflicts)
app.use('/auth', authRoutes); // /auth/signup, /auth/login
app.use('/api/videos', videoRoutes); // POST /api/videos (upload), GET /api/videos (list), etc.
app.use('/api/comments', commentRoutes); // POST /api/comments, GET /api/comments/:videoId
app.use('/api/users', userRoutes); // GET /api/users/user/:id, GET /api/users/userVideos/:id
app.use('/api/channels', channelRoutes); // POST /api/channels, etc.

const PORT = process.env.PORT || 4000;

// Start server and connect to database
const startServer = async () => {
  try {
    // Connect to database
    await connectDB();
    
    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📡 API available at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    console.error('\n⚠️ Server will not start without database connection.');
    console.error('Please fix the database connection issue and try again.');
    process.exit(1);
  }
};

startServer();
