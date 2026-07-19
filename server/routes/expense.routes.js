import express from 'express';
import {
  createExpense,
  getExpenses,
  updateExpenseStatus,
  updateExpense,
  deleteExpense,
} from '../controllers/expense.controller.js';
import { protect, authorize } from '../middlewares/auth.js';
import upload from '../middlewares/upload.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .post(upload.single('receipt'), createExpense)
  .get(getExpenses);

router.route('/:id')
  .put(upload.single('receipt'), updateExpense)
  .delete(deleteExpense);

router.put('/:id/status', authorize('Administrator', 'Project Manager', 'Site Manager'), updateExpenseStatus);

export default router;
