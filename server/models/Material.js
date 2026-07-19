import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema({
  site: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ConstructionSite',
    required: [true, 'Construction site is required'],
    index: true,
  },
  name: {
    type: String,
    required: [true, 'Material name is required'],
    trim: true,
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    default: 0,
  },
  unit: {
    type: String,
    required: [true, 'Unit of measurement is required'],
    trim: true,
  },
  minimumRequired: {
    type: Number,
    required: [true, 'Minimum required threshold is required'],
    default: 0,
  }
}, {
  timestamps: true
});

// Compound index to guarantee uniqueness of a material name per site
materialSchema.index({ site: 1, name: 1 }, { unique: true });

const Material = mongoose.model('Material', materialSchema);
export default Material;
