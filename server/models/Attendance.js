import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required'],
    index: true,
  },
  site: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ConstructionSite',
    required: [true, 'Construction site is required'],
    index: true,
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    index: true,
  },
  status: {
    type: String,
    enum: ['Present', 'Absent', 'Leave'],
    required: [true, 'Attendance status is required'],
  },
  checkInTime: {
    type: String, // format HH:MM
  },
  checkOutTime: {
    type: String, // format HH:MM
  },
  markedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Attendance logger is required'],
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate attendance logs for a user on the same date and site
attendanceSchema.index({ user: 1, site: 1, date: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;
