const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  contact_no: {
    type: String,
    trim: true,
  },
  location: {
    type: String,
    trim: true,
  },
  department: {
    type: String,
    trim: true,
  },
  job_position: {
    type: String,
    trim: true,
  },
  bio: {
    type: String,
    trim: true,
  },
  resetToken: {
    type: String,
    default: null,
  },
  resetTokenExpiry: {
    type: Date,
    default: null,
  },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);