import DailyProgress from '../models/DailyProgress.js';
import { uploadToCloudinary } from '../config/cloudinary.js';

/**
 * Submits daily site progress. Supports uploading multiple photos under req.files.
 */
export const submitProgress = async (req, res) => {
  try {
    const { site, date, workDone, laborCount, materialsUsed, blockers } = req.body;
    let photos = [];

    // Check if multiple files are attached under 'photos'
    if (req.files && req.files.length > 0) {
      const uploadPromises = req.files.map((file) => uploadToCloudinary(file.buffer, 'progress'));
      photos = await Promise.all(uploadPromises);
    }

    // Parse materialsUsed since form-data is typically text-serialized
    let parsedMaterials = [];
    if (materialsUsed) {
      try {
        parsedMaterials = typeof materialsUsed === 'string' ? JSON.parse(materialsUsed) : materialsUsed;
      } catch (e) {
        console.warn('Could not parse materialsUsed field:', e.message);
      }
    }

    const progress = await DailyProgress.create({
      site,
      date: date ? new Date(date) : new Date(),
      workDone,
      laborCount: laborCount ? parseInt(laborCount, 10) : 0,
      materialsUsed: parsedMaterials,
      reportedBy: req.user._id,
      photos,
      blockers: blockers || '',
    });

    return res.status(201).json({
      success: true,
      message: 'Daily progress reported successfully',
      data: progress,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Retrieves all progress logs for a specific construction site.
 */
export const getProgressBySite = async (req, res) => {
  const { siteId } = req.params;

  try {
    const logs = await DailyProgress.find({ site: siteId })
      .populate('reportedBy', 'name email role')
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      data: logs,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Retrieve details for a specific log id.
 */
export const getProgressById = async (req, res) => {
  try {
    const log = await DailyProgress.findById(req.params.id)
      .populate('site', 'name address')
      .populate('reportedBy', 'name email role');

    if (!log) {
      return res.status(404).json({ success: false, message: 'Progress log not found' });
    }
    return res.status(200).json({
      success: true,
      data: log,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Edit/Update progress details.
 */
export const updateProgress = async (req, res) => {
  try {
    const progress = await DailyProgress.findById(req.params.id);
    if (!progress) {
      return res.status(404).json({ success: false, message: 'Progress log not found' });
    }

    // Role check: Site Engineers can only edit their own logs
    if (req.user.role === 'Site Engineer' && progress.reportedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this progress report' });
    }

    const { workDone, laborCount, materialsUsed, blockers, date } = req.body;

    if (workDone) progress.workDone = workDone;
    if (laborCount !== undefined) progress.laborCount = parseInt(laborCount, 10);
    if (blockers !== undefined) progress.blockers = blockers;
    if (date) progress.date = new Date(date);

    if (materialsUsed) {
      try {
        progress.materialsUsed = typeof materialsUsed === 'string' ? JSON.parse(materialsUsed) : materialsUsed;
      } catch (e) {
        console.warn('Could not parse materialsUsed field:', e.message);
      }
    }

    // Add new photos if uploaded
    if (req.files && req.files.length > 0) {
      const uploadPromises = req.files.map((file) => uploadToCloudinary(file.buffer, 'progress'));
      const newPhotos = await Promise.all(uploadPromises);
      progress.photos = [...(progress.photos || []), ...newPhotos];
    }

    await progress.save();

    return res.status(200).json({
      success: true,
      message: 'Progress details updated successfully',
      data: progress,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Deletes a progress log.
 */
export const deleteProgress = async (req, res) => {
  try {
    const progress = await DailyProgress.findById(req.params.id);
    if (!progress) {
      return res.status(404).json({ success: false, message: 'Progress log not found' });
    }

    // Site Engineers can only delete their own logs
    if (req.user.role === 'Site Engineer' && progress.reportedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this progress report' });
    }

    await DailyProgress.findByIdAndDelete(req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Progress log deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
