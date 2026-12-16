import { Router } from 'express';
import * as PlaylistController from '../controllers/playlist.controller';
import { validateBody } from '../middlewares/validation.middleware';
import { createPlaylistSchema } from '../schemas/playlist.schema';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.post('/', authenticate, validateBody(createPlaylistSchema), PlaylistController.createPlaylist);
router.get('/', authenticate, PlaylistController.listPlaylists);
router.get('/:id', authenticate, PlaylistController.getPlaylistById);
router.post('/:id/tracks', authenticate, PlaylistController.addTrackToPlaylist);
router.delete('/:id/tracks/:trackId', authenticate, PlaylistController.removeTrackFromPlaylist);

export default router;
