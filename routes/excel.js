const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { 
  uploadEmployeeFile, 
  uploadManagerFile, 
  processData, 
  downloadExcel,
  getProcessedData 
} = require('../controllers/excelController');

// Upload employee file
router.post('/upload-employee', upload.single('employeeFile'), uploadEmployeeFile);

// Upload manager file
router.post('/upload-manager', upload.single('managerFile'), uploadManagerFile);

// Process data
router.post('/process-data', processData);

// Download processed Excel file
router.get('/download/:filename', downloadExcel);

// Get processed data
router.get('/data', getProcessedData);

module.exports = router; 