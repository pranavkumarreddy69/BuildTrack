import Expense from '../models/Expense.js';
import Project from '../models/Project.js';
import { uploadToCloudinary } from '../config/cloudinary.js';

/**
 * Submits a new expense. Supports receipt file uploads through Multer.
 */
export const createExpense = async (req, res) => {
  try {
    const { project, site, category, amount, description, date } = req.body;
    let receiptUrl = '';

    // If an image/document buffer is uploaded, upload to Cloudinary
    if (req.file) {
      receiptUrl = await uploadToCloudinary(req.file.buffer, 'expenses');
    }

    const expense = await Expense.create({
      project,
      site: site || undefined,
      category,
      amount: parseFloat(amount),
      description,
      date: date ? new Date(date) : new Date(),
      receiptUrl,
      submittedBy: req.user._id,
      status: 'Pending',
    });

    return res.status(201).json({
      success: true,
      message: 'Expense reported successfully',
      data: expense,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Retrieve expenses. Admins see all, managers see project expenses, engineers see what they submitted.
 */
export const getExpenses = async (req, res) => {
  const { projectId, siteId } = req.query;

  try {
    let query = {};

    if (projectId) query.project = projectId;
    if (siteId) query.site = siteId;

    // Apply role-based query restrictions
    if (['Project Manager', 'Site Manager'].includes(req.user.role)) {
      const managedProjects = await Project.find({ manager: req.user._id });
      const managedIds = managedProjects.map(p => p._id);
      query.project = { $in: managedIds };
      if (projectId && !managedIds.map(id => id.toString()).includes(projectId)) {
        return res.status(403).json({ success: false, message: 'Access denied: You do not manage this project.' });
      }
    } else if (req.user.role === 'Site Engineer') {
      query.submittedBy = req.user._id;
    }

    const expenses = await Expense.find(query)
      .populate('project', 'name budget')
      .populate('site', 'name')
      .populate('submittedBy', 'name email role')
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      data: expenses,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Approve or Reject an expense (Admins and Site Managers).
 */
export const updateExpenseStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status. Choose Approved or Rejected.' });
  }

  try {
    const expense = await Expense.findById(id).populate('project');
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense log not found' });
    }

    // Role verification: Manager/PM can only update status if they manage this project
    if (['Project Manager', 'Site Manager'].includes(req.user.role)) {
      if (expense.project.manager.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized to approve expenses for this project' });
      }
    }

    expense.status = status;
    await expense.save();

    return res.status(200).json({
      success: true,
      message: `Expense state updated to: ${status}`,
      data: expense,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Edit/Update expense details.
 */
export const updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense log not found' });
    }

    // Role check: Site Engineers can only edit their own pending entries
    if (req.user.role === 'Site Engineer' && expense.submittedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this expense report' });
    }

    // Prevent editing finalized logs
    if (expense.status !== 'Pending' && req.user.role !== 'Administrator') {
      return res.status(400).json({ success: false, message: 'Cannot edit a finalized (approved/rejected) expense.' });
    }

    const { project, site, category, amount, description, date } = req.body;

    if (project) expense.project = project;
    expense.site = site || undefined;
    if (category) expense.category = category;
    if (amount) expense.amount = parseFloat(amount);
    if (description) expense.description = description;
    if (date) expense.date = new Date(date);

    if (req.file) {
      expense.receiptUrl = await uploadToCloudinary(req.file.buffer, 'expenses');
    }

    await expense.save();

    return res.status(200).json({
      success: true,
      message: 'Expense details updated successfully',
      data: expense,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Deletes an expense entry.
 */
export const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense log not found' });
    }

    // Role check: Site Engineers can only delete their own pending logs
    if (req.user.role === 'Site Engineer' && expense.submittedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this expense report' });
    }

    if (expense.status !== 'Pending' && req.user.role !== 'Administrator') {
      return res.status(400).json({ success: false, message: 'Cannot delete a finalized expense report.' });
    }

    await Expense.findByIdAndDelete(req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Expense log deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
