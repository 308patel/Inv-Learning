import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import albumRoutes from './routes/album.routes';
import trackRoutes from './routes/track.routes';
import playlistRoutes from './routes/playlist.routes';
import favoriteRoutes from './routes/favorite.routes';
import { AppError } from './utils/errors';

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/albums', albumRoutes);
app.use('/api/tracks', trackRoutes);
app.use('/api/playlists', playlistRoutes);
app.use('/api/favorites', favoriteRoutes);

// Catch 404 for unhandled routes
app.use((req: Request, _res: Response, next: NextFunction) => {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404));
});

// Global Error Handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    res.status(err.status).json({
      status: err.status,
      message: err.message,
      error: err.message
    });
    return;
  }

  // Handle default runtime errors
  console.error('Unhandled Error:', err);
  res.status(500).json({
    status: 500,
    message: 'Internal Server Error',
    error: err.message || 'An unexpected error occurred'
  });
});

export default app;
