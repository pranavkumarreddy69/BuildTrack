import mongoose from 'mongoose';

const constructionSiteSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Site name is required'],
    trim: true,
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Associated project is required'],
    index: true,
  },
  address: {
    type: String,
    required: [true, 'Site address is required'],
    trim: true,
  },
  status: {
    type: String,
    enum: ['Active', 'Suspended', 'Completed'],
    default: 'Active',
  },
  engineers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  notes: {
    type: String,
    trim: true,
  }
}, {
  timestamps: true
});

const ConstructionSite = mongoose.model('ConstructionSite', constructionSiteSchema);
export default ConstructionSite;
