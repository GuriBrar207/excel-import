const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');
const Employee = require('../models/Employee');

// Store uploaded files temporarily
let uploadedFiles = {
  employeeFile: null,
  managerFile: null
};

exports.uploadEmployeeFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an Excel file' });
    }

    uploadedFiles.employeeFile = req.file.path;
    res.json({ 
      message: 'Employee file uploaded successfully',
      filename: req.file.filename
    });
  } catch (error) {
    res.status(500).json({ message: 'Error uploading file', error: error.message });
  }
};

exports.uploadManagerFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an Excel file' });
    }

    uploadedFiles.managerFile = req.file.path;
    res.json({ 
      message: 'Manager file uploaded successfully',
      filename: req.file.filename
    });
  } catch (error) {
    res.status(500).json({ message: 'Error uploading file', error: error.message });
  }
};

exports.processData = async (req, res) => {
  try {
    if (!uploadedFiles.employeeFile || !uploadedFiles.managerFile) {
      return res.status(400).json({ 
        message: 'Please upload both employee and manager files first' 
      });
    }

    // Read employee file
    const employeeWorkbook = XLSX.readFile(uploadedFiles.employeeFile);
    const employeeSheet = employeeWorkbook.Sheets[employeeWorkbook.SheetNames[0]];
    const employeeData = XLSX.utils.sheet_to_json(employeeSheet);

    // Read manager file
    const managerWorkbook = XLSX.readFile(uploadedFiles.managerFile);
    const managerSheet = managerWorkbook.Sheets[managerWorkbook.SheetNames[0]];
    const managerData = XLSX.utils.sheet_to_json(managerSheet);

    // Create manager mapping
    const managerMapping = {};
    managerData.forEach(row => {
      const empId = row['emp id'] || row['empId'] || row['Employee ID'];
      const managerName = row['manager name'] || row['managerName'] || row['Manager Name'];
      if (empId && managerName) {
        managerMapping[empId.toString()] = managerName;
      }
    });

    // Process and map employee data
    const processedData = [];
    const errors = [];

    employeeData.forEach((row, index) => {
      try {
        const empId = row['emp id'] || row['empId'] || row['Employee ID'];
        const name = row['name'] || row['Name'];
        const inTime = row['in time'] || row['inTime'] || row['In Time'];
        const outTime = row['out time'] || row['outTime'] || row['Out Time'];
        const shift = row['shift'] || row['Shift'];

        if (!empId || !name || !inTime || !outTime || !shift) {
          errors.push(`Row ${index + 2}: Missing required fields`);
          return;
        }

        const managerName = managerMapping[empId.toString()] || 'Not Assigned';

        processedData.push({
          empId: empId.toString(),
          name: name.toString(),
          inTime: inTime.toString(),
          outTime: outTime.toString(),
          shift: shift.toString().toLowerCase(),
          managerName: managerName
        });
      } catch (error) {
        errors.push(`Row ${index + 2}: ${error.message}`);
      }
    });

    // Save to database
    await Employee.deleteMany({}); // Clear existing data
    const savedEmployees = await Employee.insertMany(processedData);

    // Generate Excel file
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(processedData);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Processed Data');

    const excelFileName = `processed_data_${Date.now()}.xlsx`;
    const excelFilePath = path.join('uploads', excelFileName);
    XLSX.writeFile(workbook, excelFilePath);

    // Clean up uploaded files
    if (fs.existsSync(uploadedFiles.employeeFile)) {
      fs.unlinkSync(uploadedFiles.employeeFile);
    }
    if (fs.existsSync(uploadedFiles.managerFile)) {
      fs.unlinkSync(uploadedFiles.managerFile);
    }

    // Reset uploaded files
    uploadedFiles = { employeeFile: null, managerFile: null };

    res.json({
      message: 'Data processed successfully',
      processedCount: processedData.length,
      errors: errors,
      downloadUrl: `/api/excel/download/${excelFileName}`,
      data: processedData
    });

  } catch (error) {
    res.status(500).json({ message: 'Error processing data', error: error.message });
  }
};

exports.downloadExcel = async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join('uploads', filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.download(filePath, filename, (err) => {
      if (err) {
        res.status(500).json({ message: 'Error downloading file' });
      }
      // Clean up file after download
      setTimeout(() => {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }, 5000);
    });

  } catch (error) {
    res.status(500).json({ message: 'Error downloading file', error: error.message });
  }
};

exports.getProcessedData = async (req, res) => {
  try {
    const employees = await Employee.find({}).sort({ createdAt: -1 });
    res.json({ data: employees });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching data', error: error.message });
  }
}; 