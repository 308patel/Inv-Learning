import { Router } from 'express';
import * as TrackController from '../controllers/track.controller';
import { validateBody } from '../middlewares/validation.middleware';
import { createTrackSchema, updateTrackSchema } from '../schemas/track.schema';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { UserRole } from '../constants/enums';

const router = Router();

router.post('/', authenticate, authorize(UserRole.ARTIST, UserRole.ADMIN), validateBody(createTrackSchema), TrackController.createTrack);
router.get('/', authenticate, TrackController.listTracks);
router.get('/:id', authenticate, TrackController.getTrackById);
router.put('/:id', authenticate, validateBody(updateTrackSchema), TrackController.updateTrack);
router.delete('/:id', authenticate, TrackController.deleteTrack);

export default router;
