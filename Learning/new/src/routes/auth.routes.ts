import { Router } from 'express';
import * as AuthController from '../controllers/auth.controller';
import { validateBody } from '../middlewares/validation.middleware';
import { registerSchema, loginSchema, createArtistSchema } from '../schemas/auth.schema';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import { UserRole } from '../constants/enums';

const router = Router();

router.post('/register', validateBody(registerSchema), AuthController.register);
router.post('/login', validateBody(loginSchema), AuthController.login);
router.get('/me', authenticate, AuthController.getMe);

// Admin-only: Create Artist
router.post('/artists', authenticate, authorize(UserRole.ADMIN), validateBody(createArtistSchema), AuthController.createArtist);

// Public-authenticated: List Artists
router.get('/artists', authenticate, AuthController.listArtists);

export default router;

