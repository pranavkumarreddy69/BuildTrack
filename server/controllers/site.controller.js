import ConstructionSite from '../models/ConstructionSite.js';
import Project from '../models/Project.js';

export const createSite = async (req, res) => {
  try {
    const { name, project, address, engineers, notes } = req.body;
    
    // Ensure the project exists
    const projectExists = await Project.findById(project);
    if (!projectExists) {
      return res.status(404).json({ success: false, message: 'Parent project not found' });
    }

    const site = await ConstructionSite.create({
      name,
      project,
      address,
      engineers: engineers || [],
      notes
    });

    return res.status(201).json({
      success: true,
      message: 'Construction site created successfully',
      data: site
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getSites = async (req, res) => {
  try {
    let query = {};

    // Access control:
    if (['Project Manager', 'Site Manager'].includes(req.user.role)) {
      // Find projects managed by this user
      const projects = await Project.find({ manager: req.user._id });
      const projectIds = projects.map(p => p._id);
      query.project = { $in: projectIds };
    } else if (req.user.role === 'Site Engineer') {
      // Find sites assigned to this engineer
      query.engineers = req.user._id;
    }

    const sites = await ConstructionSite.find(query)
      .populate('project', 'name budget manager')
      .populate('engineers', 'name email role phone');

    return res.status(200).json({
      success: true,
      data: sites
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getSiteById = async (req, res) => {
  try {
    const site = await ConstructionSite.findById(req.params.id)
      .populate('project', 'name budget manager')
      .populate('engineers', 'name email role phone');
      
    if (!site) {
      return res.status(404).json({ success: false, message: 'Construction site not found' });
    }
    return res.status(200).json({
      success: true,
      data: site
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSite = async (req, res) => {
  try {
    const site = await ConstructionSite.findById(req.params.id);
    if (!site) {
      return res.status(404).json({ success: false, message: 'Construction site not found' });
    }

    const updatedSite = await ConstructionSite.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('project', 'name budget manager')
      .populate('engineers', 'name email role phone');

    return res.status(200).json({
      success: true,
      message: 'Construction site updated successfully',
      data: updatedSite
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteSite = async (req, res) => {
  try {
    const site = await ConstructionSite.findById(req.params.id);
    if (!site) {
      return res.status(404).json({ success: false, message: 'Construction site not found' });
    }

    await ConstructionSite.findByIdAndDelete(req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Construction site deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
