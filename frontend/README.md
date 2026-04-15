# Auto IN/OUT System - Frontend

Production-ready React frontend for the Auto IN/OUT System with authentication, admin dashboard, and cloud deployment support.

## 🚀 Tech Stack

- **React 18** - Modern React with functional components
- **Vite** - Fast build tool and dev server
- **React Router v6** - Client-side routing
- **Axios** - HTTP client with interceptors
- **Tailwind CSS** - Utility-first CSS framework
- **Vitest** - Unit testing framework
- **React Testing Library** - Component testing

## 📋 Prerequisites

- Node.js 16+ and npm
- Backend API running on `http://localhost:8000`

## 🛠️ Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

The `.env` file is already configured with:

```env
VITE_API_BASE_URL=http://localhost:8000
```

For production deployment, update this URL to your backend API endpoint.

### 3. Start Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`

## 📁 Project Structure

```
src/
├── api/
│   └── axios.js              # Axios instance with interceptors
├── auth/
│   ├── AuthContext.jsx       # Authentication state management
│   └── ProtectedRoute.jsx    # Route protection wrapper
├── components/
│   ├── Navbar.jsx            # Top navigation bar
│   └── Sidebar.jsx           # Side navigation menu
├── pages/
│   ├── Login.jsx             # Login page
│   └── Dashboard.jsx         # Admin dashboard
├── tests/
│   ├── setup.js              # Test configuration
│   └── auth.test.jsx         # Authentication tests
├── App.jsx                   # Main app component
├── main.jsx                  # Application entry point
└── index.css                 # Global styles
```

## 🔐 Authentication Flow

1. **Login**: User submits credentials via `/login`
2. **Token Storage**: JWT token stored in `localStorage`
3. **Auto-Attach**: Axios interceptor adds token to all requests
4. **Protected Routes**: `ProtectedRoute` checks authentication
5. **Auto-Redirect**: 401 responses clear token and redirect to login
6. **Logout**: Clears token and redirects to login page

## 🧪 Testing

Run all tests:

```bash
npm run test
```

### Test Coverage

- ✅ Login form renders correctly
- ✅ Error handling on failed login
- ✅ Protected routes block unauthenticated users
- ✅ Protected routes allow authenticated users
- ✅ Logout clears authentication data

## 🏗️ Build for Production

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

## ☁️ Cloud Deployment

### Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

**Environment Variables**: Add `VITE_API_BASE_URL` in Vercel dashboard

### Netlify

```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy --prod
```

**Build Settings**:
- Build command: `npm run build`
- Publish directory: `dist`

### Docker (Optional)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "preview"]
```

## 🔧 Common Issues & Fixes

### Issue 1: CORS Errors

**Problem**: API requests blocked by CORS policy

**Solution**: Add CORS middleware to Flask backend:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Issue 2: 401 Unauthorized Loop

**Problem**: Constant redirects to login page

**Solution**: Check if backend is running and token is valid. Clear localStorage:

```javascript
localStorage.clear()
```

### Issue 3: Build Fails

**Problem**: `npm run build` fails

**Solution**: Delete `node_modules` and reinstall:

```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Issue 4: Environment Variables Not Working

**Problem**: `VITE_API_BASE_URL` is undefined

**Solution**: Ensure `.env` file exists and variables start with `VITE_`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Restart dev server after changing `.env`.

## 📚 API Integration

### Login Endpoint

```javascript
POST /token
Content-Type: application/x-www-form-urlencoded

username=admin&password=password123

Response:
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "token_type": "bearer"
}
```

### Dashboard Stats Endpoint

```javascript
GET /api/dashboard/stats
Authorization: Bearer {token}

Response:
{
  "total_employees": 10,
  "total_users": 15,
  "pending_salaries": 3,
  "checked_in_today": 7
}
```

## 🎨 Customization

### Change Primary Color

Edit `tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        // Your custom colors
      }
    }
  }
}
```

### Add New Routes

1. Create page component in `src/pages/`
2. Add route in `src/App.jsx`:

```javascript
<Route path="/new-page" element={
  <ProtectedRoute>
    <NewPage />
  </ProtectedRoute>
} />
```

3. Add menu item in `src/components/Sidebar.jsx`

## 📝 Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run test` | Run tests |

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Run tests: `npm run test`
4. Build: `npm run build`
5. Submit pull request

## 📄 License

MIT License

## 🆘 Support

For issues or questions, contact the development team.

---

**Version**: 1.0.0  
**Last Updated**: January 2026
