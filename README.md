# Start Server 
npm run dev


# Register
- **POST** `/api/auth/register`
- Body:
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user"  
}
```

# Login
- **POST** `/api/auth/login`
- Body:
```json
{
  "email": "rayen@example.com",
  "password": "password123"
}
