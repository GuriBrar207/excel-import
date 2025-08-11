# Excel Processing API Testing Guide

## Base URL: http://localhost:3000

### 1. Upload Employee File
**POST** `/api/excel/upload-employee`
- **Content-Type:** `multipart/form-data`
- **Field Name:** `employeeFile`
- **File Type:** Excel (.xlsx, .xls)

**Expected Excel Format:**
| emp id | name | in time | out time | shift |
|--------|------|---------|----------|-------|
| EMP001 | John | 09:00 | 17:00 | morning |
| EMP002 | Jane | 14:00 | 22:00 | evening |

**Response:**
```json
{
  "message": "Employee file uploaded successfully",
  "filename": "employeeFile-1234567890.xlsx",
  "data": [
    {
      "emp id": "EMP001",
      "name": "John",
      "in time": "09:00",
      "out time": "17:00",
      "shift": "morning"
    },
    {
      "emp id": "EMP002",
      "name": "Jane",
      "in time": "14:00",
      "out time": "22:00",
      "shift": "evening"
    }
  ],
  "rowCount": 2
}
```

### 2. Upload Manager File
**POST** `/api/excel/upload-manager`
- **Content-Type:** `multipart/form-data`
- **Field Name:** `managerFile`
- **File Type:** Excel (.xlsx, .xls)

**Expected Excel Format:**
| emp id | manager name |
|--------|-------------|
| EMP001 | Manager A |
| EMP002 | Manager B |

**Response:**
```json
{
  "message": "Manager file uploaded successfully",
  "filename": "managerFile-1234567890.xlsx",
  "data": [
    {
      "emp id": "EMP001",
      "manager name": "Manager A"
    },
    {
      "emp id": "EMP002",
      "manager name": "Manager B"
    }
  ],
  "rowCount": 2
}
```

### 3. Process Data
**POST** `/api/excel/process-data`
- **Content-Type:** `application/json`
- **Body:** Empty (uses uploaded files)

**Response:**
```json
{
  "message": "Data processed successfully",
  "processedCount": 2,
  "errors": [],
  "downloadUrl": "/api/excel/download/processed_data_1234567890.xlsx",
  "data": [
    {
      "empId": "EMP001",
      "name": "John",
      "inTime": "09:00",
      "outTime": "17:00",
      "shift": "morning",
      "managerName": "Manager A"
    }
  ]
}
```

### 4. Download Processed Excel
**GET** `/api/excel/download/:filename`
- Downloads the processed Excel file

### 5. Get Processed Data
**GET** `/api/excel/data`
- Returns all processed data from database

## Testing with curl:

### Upload Employee File:
```bash
curl -X POST http://localhost:3000/api/excel/upload-employee \
  -F "employeeFile=@employee_data.xlsx"
```

### Upload Manager File:
```bash
curl -X POST http://localhost:3000/api/excel/upload-manager \
  -F "managerFile=@manager_data.xlsx"
```

### Process Data:
```bash
curl -X POST http://localhost:3000/api/excel/process-data
```

### Download Excel:
```bash
curl -O http://localhost:3000/api/excel/download/processed_data_1234567890.xlsx
```

## Frontend Integration:

### Upload Files:
```javascript
// Upload employee file
const formData = new FormData();
formData.append('employeeFile', file);
fetch('/api/excel/upload-employee', {
  method: 'POST',
  body: formData
})
.then(response => response.json())
.then(data => {
  console.log('Uploaded data:', data.data);
  console.log('Row count:', data.rowCount);
});

// Upload manager file
const formData = new FormData();
formData.append('managerFile', file);
fetch('/api/excel/upload-manager', {
  method: 'POST',
  body: formData
})
.then(response => response.json())
.then(data => {
  console.log('Uploaded data:', data.data);
  console.log('Row count:', data.rowCount);
});
```

### Process Data:
```javascript
fetch('/api/excel/process-data', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  }
})
.then(response => response.json())
.then(data => {
  console.log('Processed data:', data.data);
  console.log('Download URL:', data.downloadUrl);
});
```

### Download Excel:
```javascript
// Create download link
const downloadLink = document.createElement('a');
downloadLink.href = data.downloadUrl;
downloadLink.download = 'processed_data.xlsx';
downloadLink.click();
``` 