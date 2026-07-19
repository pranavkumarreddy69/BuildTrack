import express from 'express';
import { generateDailyReport, generateExpenseReport, predictInventoryShortage } from '../controllers/ai.controller.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

router.get('/daily-report/:siteId', generateDailyReport);
router.get('/expense-report/:projectId', generateExpenseReport);
router.get('/inventory-prediction/:siteId', predictInventoryShortage);

export default router;
