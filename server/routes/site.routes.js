import express from 'express';
import {
  createSite,
  getSites,
  getSiteById,
  updateSite,
  deleteSite
} from '../controllers/site.controller.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .post(authorize('Administrator', 'Project Manager', 'Site Manager'), createSite)
  .get(getSites);

router.route('/:id')
  .get(getSiteById)
  .put(authorize('Administrator', 'Project Manager', 'Site Manager'), updateSite)
  .delete(authorize('Administrator'), deleteSite);

export default router;
