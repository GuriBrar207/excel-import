// Example React frontend API calls

// Sign In API call
const signIn = async (email, password) => {
  try {
    const response = await fetch('http://localhost:3000/api/auth/signin', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    
    if (response.ok) {
      // Store token in localStorage or state
      localStorage.setItem('token', data.token);
      return data;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('Sign in error:', error);
    throw error;
  }
};

// Protected API call with token
const updateProfile = async (userData) => {
  try {
    const token = localStorage.getItem('token');
    
    const response = await fetch('http://localhost:3000/api/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(userData)
    });

    const data = await response.json();
    
    if (response.ok) {
      return data;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('Update profile error:', error);
    throw error;
  }
};

// Excel upload example
const uploadEmployeeFile = async (file) => {
  try {
    const formData = new FormData();
    formData.append('employeeFile', file);

    const response = await fetch('http://localhost:3000/api/excel/upload-employee', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();
    
    if (response.ok) {
      return data;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
};

// Process data example
const processExcelData = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/excel/process-data', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();
    
    if (response.ok) {
      // Handle processed data
      console.log('Processed data:', data.data);
      console.log('Download URL:', data.downloadUrl);
      return data;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('Process data error:', error);
    throw error;
  }
};

export { signIn, updateProfile, uploadEmployeeFile, processExcelData };
