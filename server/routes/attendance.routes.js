import express from 'express';
import {
  markAttendance,
  getSiteAttendance,
  getUserAttendance
} from '../controllers/attendance.controller.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

router.post('/mark', markAttendance);
router.get('/site/:siteId', getSiteAttendance);
router.get('/user/:userId', getUserAttendance);

export default router;
