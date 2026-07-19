import express from 'express';
import {
  getSiteMaterials,
  addMaterial,
  updateMaterialStock,
  deleteMaterial
} from '../controllers/material.controller.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', addMaterial);
router.get('/site/:siteId', getSiteMaterials);
router.route('/:id')
  .put(updateMaterialStock)
  .delete(deleteMaterial);

export default router;
