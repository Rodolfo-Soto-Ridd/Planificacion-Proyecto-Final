import { Router } from 'express';
import { authController } from './auth.controller';
import { validate } from '../../middleware/validation';
import { registerSchema, loginSchema, updateProfileSchema } from './auth.validation';
import { authMiddleware } from '../../middleware/auth';

const router = Router();

// Rutas públicas
router.post('/register', validate(registerSchema), authController.register.bind(authController));
router.post('/login', validate(loginSchema), authController.login.bind(authController));

// Rutas protegidas
router.get('/me', authMiddleware, authController.getMe.bind(authController));
router.put('/profile', authMiddleware, validate(updateProfileSchema), authController.updateProfile.bind(authController));
router.post('/logout', authMiddleware, authController.logout.bind(authController));

export default router;