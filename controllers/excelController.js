const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');
const Employee = require('../models/Employee');

// Utility functions for time conversion
const convertExcelTimeToReadable = (excelTime) => {
  try {
    const timeValue = parseFloat(excelTime);
    if (isNaN(timeValue)) return excelTime.toString();
    
    // Excel time is in days, convert to hours and minutes directly
    const totalMinutes = (timeValue - Math.floor(timeValue)) * 24 * 60;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = Math.round(totalMinutes % 60);
    
    // Handle edge case where minutes round to 60
    let finalHours = hours;
    let finalMinutes = minutes;
    if (finalMinutes === 60) {
      finalHours += 1;
      finalMinutes = 0;
    }
    
    // Format as 12-hour time
    const ampm = finalHours >= 12 ? 'PM' : 'AM';
    const displayHours = finalHours % 12 || 12;
    const displayMinutes = finalMinutes.toString().padStart(2, '0');
    
    return `${displayHours}:${displayMinutes} ${ampm}`;
  } catch (error) {
    return excelTime.toString();
  }
};

const convertReadableTimeToExcel = (readableTime) => {
  try {
    // Parse 12-hour format like "9:00 AM" or "1:30 PM"
    const match = readableTime.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return readableTime;
    
    let hours = parseInt(match[1]);
    const minutes = parseInt(match[2]);
    const ampm = match[3].toUpperCase();
    
    // Convert to 24-hour format
    if (ampm === 'PM' && hours !== 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;
    
    // Convert to Excel time format (fraction of day)
    const totalMinutes = hours * 60 + minutes;
    const excelTime = totalMinutes / (24 * 60);
    
    return excelTime;
  } catch (error) {
    return readableTime;
  }
};

const processExcelDataWithTimeConversion = (excelData) => {
  return excelData.map(row => {
    const processedRow = { ...row };
    
    // Convert time fields to readable format
    const timeFields = ['in time', 'inTime', 'In Time', 'IN Time', 'out time', 'outTime', 'Out Time', 'OUT TIME'];
    timeFields.forEach(field => {
      if (processedRow[field] !== undefined) {
        processedRow[field] = convertExcelTimeToReadable(processedRow[field]);
      }
    });
    
    return processedRow;
  });
};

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
    
    // Read and parse the Excel file
    const workbook = XLSX.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const excelData = XLSX.utils.sheet_to_json(worksheet);
    
    // Convert time fields to readable format
    const processedData = processExcelDataWithTimeConversion(excelData);
    
    res.json({ 
      message: 'Employee file uploaded successfully',
      filename: req.file.filename,
      data: processedData,
      rowCount: processedData.length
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
    
    // Read and parse the Excel file
    const workbook = XLSX.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const excelData = XLSX.utils.sheet_to_json(worksheet);
    
    // Convert time fields to readable format (if any)
    const processedData = processExcelDataWithTimeConversion(excelData);
    
    res.json({ 
      message: 'Manager file uploaded successfully',
      filename: req.file.filename,
      data: processedData,
      rowCount: processedData.length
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
      const empId = row['emp id'] || row['empId'] || row['Employee ID'] || row['Emp ID'];
      const managerName = row['manager name'] || row['managerName'] || row['Name'];
      if (empId && managerName) {
        managerMapping[empId.toString()] = managerName;
      }
    });
    // Process and map employee data
    const processedData = [];
    const errors = [];

    employeeData.forEach((row, index) => {
      try {
        const empId = row['emp id'] || row['empId'] || row['Employee ID'] || row['Emp ID'];
        const name = row['name'] || row['Name'];
        const inTime = row['in time'] || row['inTime'] || row['In Time'] || row['IN Time'];
        const outTime = row['out time'] || row['outTime'] || row['Out Time'] || row['OUT TIME'];
        const shift = row['shift'] || row['Shift'];

        if (!empId || !name || !inTime || !outTime || !shift) {
          errors.push(`Row ${index + 2}: Missing required fields - empId: ${empId}, name: ${name}, inTime: ${inTime}, outTime: ${outTime}, shift: ${shift}`);
          return;
        }

        const managerName = managerMapping[empId.toString()] || 'Not Assigned';

        processedData.push({
          empId: empId.toString(),
          name: name.toString(),
          inTime: convertExcelTimeToReadable(inTime),
          outTime: convertExcelTimeToReadable(outTime),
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

    // Generate Excel file with proper time formatting and human-readable column names
    const workbook = XLSX.utils.book_new();
    
    // Transform data to use human-readable column names
    const excelDataWithReadableColumns = processedData.map(row => ({
      'Employee ID': row.empId,
      'Name': row.name,
      'In Time': row.inTime,
      'Out Time': row.outTime,
      'Shift': row.shift,
      'Manager Name': row.managerName
    }));
    
    const worksheet = XLSX.utils.json_to_sheet(excelDataWithReadableColumns);
    
    // Set column widths for better readability
    const columnWidths = [
      { wch: 12 }, // Employee ID
      { wch: 15 }, // Name
      { wch: 12 }, // In Time
      { wch: 12 }, // Out Time
      { wch: 10 }, // Shift
      { wch: 15 }  // Manager Name
    ];
    worksheet['!cols'] = columnWidths;
    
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