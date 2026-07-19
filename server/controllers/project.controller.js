import Project from '../models/Project.js';

export const createProject = async (req, res) => {
  try {
    const { name, description, location, startDate, endDate, budget, clientName, manager } = req.body;
    
    const project = await Project.create({
      name,
      description,
      location,
      startDate,
      endDate,
      budget,
      clientName,
      manager: manager || req.user._id // default to creator if not specified
    });

    return res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getProjects = async (req, res) => {
  try {
    let query = {};
    
    // Administrators see all projects.
    // Project Managers and Site Managers see projects they manage.
    if (['Project Manager', 'Site Manager'].includes(req.user.role)) {
      query.manager = req.user._id;
    }
    // Site Engineers see all or specific assigned projects via their sites, but let's allow read permission for all/assigned
    
    const projects = await Project.find(query).populate('manager', 'name email role');
    return res.status(200).json({
      success: true,
      data: projects
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('manager', 'name email role');
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    return res.status(200).json({
      success: true,
      data: project
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Project Managers and Site Managers can only update their own projects
    if (['Project Manager', 'Site Manager'].includes(req.user.role) && project.manager.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this project' });
    }

    const updatedProject = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('manager', 'name email role');

    return res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: updatedProject
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    await Project.findByIdAndDelete(req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
