import express from 'express';
import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
  getUsers,
  updateUserStatus,
} from '../controllers/authController.js';
import { protect, authorize, refreshTokenHandler } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshTokenHandler);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);

router.use(protect);
router.get('/me', getMe);
router.put('/profile', updateProfile);
router.post('/logout', logout);
router.get('/users', authorize('super_admin', 'transport_manager'), getUsers);
router.patch('/users/:id/status', authorize('super_admin'), updateUserStatus);

export default router;
