# API Testing Guide

## Base URL: http://localhost:3000

### 1. Sign Up
**POST** `/api/auth/signup`
```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

### 2. Sign In
**POST** `/api/auth/signin`
```json
{
  "email": "test@example.com",
  "password": "password123"
}
```
*Response includes JWT token*

### 3. Forgot Password
**POST** `/api/auth/forgot-password`
```json
{
  "email": "test@example.com"
}
```
*Returns reset token (in production, this would be sent via email)*

### 4. Reset Password
**POST** `/api/auth/reset-password`
```json
{
  "resetToken": "token_from_forgot_password",
  "newPassword": "newpassword123",
  "confirmPassword": "newpassword123"
}
```

### 5. Update Profile (Protected)
**PUT** `/api/auth/profile`
**Headers:** `Authorization: Bearer your_jwt_token`

```json
{
  "name": "Updated Name",
  "email": "newemail@example.com",
  "contact_no": "+1234567890",
  "location": "New York, USA",
  "department": "Engineering",
  "job_position": "Senior Developer",
  "bio": "Experienced software developer with 5+ years of experience"
}
```

### 6. Change Password (Protected)
**PUT** `/api/auth/change-password`
**Headers:** `Authorization: Bearer your_jwt_token`

```json
{
  "currentPassword": "password123",
  "newPassword": "newpassword123",
  "confirmPassword": "newpassword123"
}
```

### 7. Logout (Protected)
**POST** `/api/auth/logout`
**Headers:** `Authorization: Bearer your_jwt_token`

## Testing with curl:

### Sign Up:
```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123","confirmPassword":"password123"}'
```

### Sign In:
```bash
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Forgot Password:
```bash
curl -X POST http://localhost:3000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

### Update Profile (replace YOUR_TOKEN):
```bash
curl -X PUT http://localhost:3000/api/auth/profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name":"Updated Name","contact_no":"+1234567890","location":"New York","department":"Engineering","job_position":"Senior Developer","bio":"Experienced developer"}'
```

### Change Password (replace YOUR_TOKEN):
```bash
curl -X PUT http://localhost:3000/api/auth/change-password \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"currentPassword":"password123","newPassword":"newpassword123","confirmPassword":"newpassword123"}'
``` 