import express from 'express';
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject
} from '../controllers/project.controller.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .post(authorize('Administrator', 'Project Manager', 'Site Manager'), createProject)
  .get(getProjects);

router.route('/:id')
  .get(getProjectById)
  .put(authorize('Administrator', 'Project Manager', 'Site Manager'), updateProject)
  .delete(authorize('Administrator'), deleteProject);

export default router;
