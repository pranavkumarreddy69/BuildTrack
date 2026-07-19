import Material from '../models/Material.js';

export const getSiteMaterials = async (req, res) => {
  const { siteId } = req.params;
  try {
    const materials = await Material.find({ site: siteId });
    return res.status(200).json({
      success: true,
      data: materials,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const addMaterial = async (req, res) => {
  const { site, name, quantity, unit, minimumRequired } = req.body;
  try {
    // Check if material already exists at this site
    const existing = await Material.findOne({ site, name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Material already registered at this site. Try updating its quantity.' });
    }

    const material = await Material.create({
      site,
      name,
      quantity,
      unit,
      minimumRequired,
    });

    return res.status(201).json({
      success: true,
      message: 'Material registered successfully',
      data: material,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateMaterialStock = async (req, res) => {
  const { id } = req.params;
  const { quantity, minimumRequired } = req.body;

  try {
    const material = await Material.findById(id);
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found' });
    }

    if (quantity !== undefined) material.quantity = quantity;
    if (minimumRequired !== undefined) material.minimumRequired = minimumRequired;

    await material.save();

    return res.status(200).json({
      success: true,
      message: 'Stock details updated successfully',
      data: material,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteMaterial = async (req, res) => {
  const { id } = req.params;
  try {
    const material = await Material.findByIdAndDelete(id);
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found' });
    }
    return res.status(200).json({
      success: true,
      message: 'Material deleted from inventory successfully',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
