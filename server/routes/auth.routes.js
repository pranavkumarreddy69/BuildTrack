import express from 'express';
import { registerUser, loginUser, getProfile, getUsers } from '../controllers/auth.controller.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected routes
router.get('/profile', protect, getProfile);
router.get('/users', protect, getUsers);

export default router;
