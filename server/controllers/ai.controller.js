import DailyProgress from '../models/DailyProgress.js';
import Expense from '../models/Expense.js';
import Project from '../models/Project.js';
import Material from '../models/Material.js';
import ConstructionSite from '../models/ConstructionSite.js';
import {
  summarizeDailyProgress,
  summarizeExpenses,
  predictMaterialShortages,
} from '../services/ai.service.js';

/**
 * Gathers daily progress records for a site and requests a summary from Gemini AI.
 */
export const generateDailyReport = async (req, res) => {
  const { siteId } = req.params;
  const { date } = req.query;

  try {
    const site = await ConstructionSite.findById(siteId);
    if (!site) {
      return res.status(404).json({ success: false, message: 'Construction site not found' });
    }

    const parsedDate = date ? new Date(date) : new Date();
    parsedDate.setUTCHours(0, 0, 0, 0);

    const nextDay = new Date(parsedDate);
    nextDay.setDate(nextDay.getDate() + 1);

    // Find progress logs on this specific calendar date
    const logs = await DailyProgress.find({
      site: siteId,
      date: { $gte: parsedDate, $lt: nextDay },
    }).populate('reportedBy', 'name');

    if (logs.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No daily progress reported yet on this date to summarize. Please submit a log first.',
      });
    }

    const report = await summarizeDailyProgress(site.name, parsedDate, logs);
    return res.status(200).json({
      success: true,
      message: 'AI progress report generated successfully',
      data: report,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Aggregates project expenses and runs budget analysis with AI.
 */
export const generateExpenseReport = async (req, res) => {
  const { projectId } = req.params;

  try {
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const expenses = await Expense.find({ project: projectId });

    const report = await summarizeExpenses(project.name, project.budget, expenses);
    return res.status(200).json({
      success: true,
      message: 'AI expense insights compiled successfully',
      data: report,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Queries site inventory levels and passes velocity and safety targets to AI for shortage forecasts.
 */
export const predictInventoryShortage = async (req, res) => {
  const { siteId } = req.params;

  try {
    const site = await ConstructionSite.findById(siteId);
    if (!site) {
      return res.status(404).json({ success: false, message: 'Construction site not found' });
    }

    const inventory = await Material.find({ site: siteId });

    if (inventory.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No materials registered for this site. Cannot run prediction.',
      });
    }

    const prediction = await predictMaterialShortages(site.name, inventory);
    return res.status(200).json({
      success: true,
      message: 'AI stock forecasting completed successfully',
      data: prediction,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
