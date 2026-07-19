import mongoose from 'mongoose';

const dailyProgressSchema = new mongoose.Schema({
  site: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ConstructionSite',
    required: [true, 'Construction site is required'],
    index: true,
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now,
    index: true,
  },
  workDone: {
    type: String,
    required: [true, 'Work done details are required'],
    trim: true,
  },
  laborCount: {
    type: Number,
    default: 0,
  },
  materialsUsed: [{
    materialName: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true
    },
    unit: {
      type: String,
      required: true
    }
  }],
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Reporter reference is required'],
    index: true,
  },
  photos: [{
    type: String // Cloudinary secure URLs
  }],
  blockers: {
    type: String,
    trim: true,
  }
}, {
  timestamps: true
});

const DailyProgress = mongoose.model('DailyProgress', dailyProgressSchema);
export default DailyProgress;
