const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  empId: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  inTime: {
    type: String,
    required: true,
  },
  outTime: {
    type: String,
    required: true,
  },
  shift: {
    type: String,
    enum: ['morning', 'evening', 'general', 'night'],
    required: true,
  },
  managerName: {
    type: String,
    default: null,
  },
  processedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('Employee', employeeSchema); 