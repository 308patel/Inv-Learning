import { Router } from 'express';
import * as FavoriteController from '../controllers/favorite.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.post('/:trackId', authenticate, FavoriteController.likeTrack);
router.delete('/:trackId', authenticate, FavoriteController.unlikeTrack);
router.get('/', authenticate, FavoriteController.getFavorites);

export default router;
