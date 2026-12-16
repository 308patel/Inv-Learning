import { Router } from 'express';
import * as AlbumController from '../controllers/album.controller';
import { validateBody } from '../middlewares/validation.middleware';
import { createAlbumSchema } from '../schemas/album.schema';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { UserRole } from '../constants/enums';

const router = Router();

router.post('/', authenticate, authorize(UserRole.ARTIST, UserRole.ADMIN), validateBody(createAlbumSchema), AlbumController.createAlbum);
router.get('/', authenticate, AlbumController.listAlbums);
router.get('/:id', authenticate, AlbumController.getAlbumById);

export default router;
