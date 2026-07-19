import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: [true, 'Associated project is required'],
    index: true,
  },
  site: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ConstructionSite',
    index: true,
  },
  category: {
    type: String,
    required: [true, 'Expense category is required'],
    enum: ['Materials', 'Labor', 'Equipment', 'Permits', 'Other'],
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now,
  },
  receiptUrl: {
    type: String,
  },
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Expense submitter is required'],
    index: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending',
  }
}, {
  timestamps: true
});

const Expense = mongoose.model('Expense', expenseSchema);
export default Expense;
