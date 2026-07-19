import express from 'express';
import {
  submitProgress,
  getProgressBySite,
  getProgressById,
  updateProgress,
  deleteProgress,
} from '../controllers/progress.controller.js';
import { protect } from '../middlewares/auth.js';
import upload from '../middlewares/upload.js';

const router = express.Router();

router.use(protect);

// Allow up to 5 progress photos per daily progress log submission
router.post('/', upload.array('photos', 5), submitProgress);
router.get('/site/:siteId', getProgressBySite);

router.route('/:id')
  .get(getProgressById)
  .put(upload.array('photos', 5), updateProgress)
  .delete(deleteProgress);

export default router;
