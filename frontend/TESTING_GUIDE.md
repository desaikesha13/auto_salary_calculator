# Testing Guide - Auto IN/OUT System

## ✅ Backend Changes Made

Added CORS middleware to `app/main.py` to allow frontend requests from `http://localhost:5173`

## 🚀 Manual Testing Steps

### Step 1: Start the Backend

Open a **new terminal** and run:

```bash
cd "E:\Sem 8 Internship\auto_salary_calculator"

# Activate virtual environment (if you have one)
# Windows:
venv\Scripts\activate

# Start the backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Expected Output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

**Verify Backend:** Open browser to `http://localhost:8000/docs` - you should see the FastAPI Swagger documentation.

---

### Step 2: Install Frontend Dependencies

Open a **second terminal** and run:

```bash
cd "E:\Sem 8 Internship\auto_salary_calc_fe"
npm install
```

This will install all dependencies (React, React Router, Axios, Tailwind CSS, etc.)

**Wait for completion** - this may take 2-3 minutes.

---

### Step 3: Start the Frontend

In the same terminal (after npm install completes):

```bash
npm run dev
```

**Expected Output:**
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

The browser should automatically open to `http://localhost:5173`

---

### Step 4: Test the Application

#### 4.1 Login Page Test

1. **Navigate to:** `http://localhost:5173`
2. **You should see:** A clean login page with "Welcome Back" heading
3. **Check:**
   - Username input field
   - Password input field
   - "Sign In" button
   - Gradient background

#### 4.2 Test Invalid Login

1. **Enter:**
   - Username: `wronguser`
   - Password: `wrongpass`
2. **Click:** "Sign In"
3. **Expected:** Red error message appears: "Incorrect username or password"

#### 4.3 Create Admin User (First Time Only)

If you don't have an admin user yet, create one:

**Option A - Using Swagger UI:**
1. Go to `http://localhost:8000/docs`
2. Find `POST /register-admin` endpoint
3. Click "Try it out"
4. Enter:
   ```json
   {
     "username": "admin",
     "email": "admin@example.com",
     "password": "admin123",
     "role": "admin"
   }
   ```
5. Click "Execute"

**Option B - Using curl:**
```bash
curl -X POST "http://localhost:8000/register-admin" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@example.com",
    "password": "admin123",
    "role": "admin"
  }'
```

#### 4.4 Test Successful Login

1. **Enter:**
   - Username: `admin`
   - Password: `admin123`
2. **Click:** "Sign In"
3. **Expected:** 
   - Redirected to `/dashboard`
   - See dashboard with stats cards
   - Top navbar shows username and logout button
   - Left sidebar shows navigation menu

#### 4.5 Test Dashboard

**Check the following elements:**

1. **Top Navbar:**
   - Title: "Auto IN/OUT System"
   - Subtitle: "Admin Dashboard"
   - User avatar with first letter of username
   - Username displayed
   - Role displayed (admin)
   - Logout button

2. **Left Sidebar:**
   - Dashboard (highlighted/active)
   - Employees
   - Attendance
   - Salary
   - Users

3. **Dashboard Stats Cards:**
   - Total Employees (with blue icon)
   - Total Users (with green icon)
   - Pending Salaries (with yellow icon)
   - Checked In Today (with purple icon)

4. **Welcome Card:**
   - Welcome message
   - Description text
   - "View All Employees" button
   - "Generate Reports" button

#### 4.6 Test Protected Routes

1. **Click Logout**
2. **Expected:** Redirected to `/login`
3. **Try to access:** `http://localhost:5173/dashboard` directly
4. **Expected:** Automatically redirected to `/login`

#### 4.7 Test Token Persistence

1. **Login successfully**
2. **Refresh the page** (F5)
3. **Expected:** Still logged in, dashboard still shows

#### 4.8 Test Responsive Design

1. **Open browser DevTools** (F12)
2. **Toggle device toolbar** (Ctrl+Shift+M)
3. **Test different viewports:**
   - Mobile: 375px
   - Tablet: 768px
   - Desktop: 1920px
4. **Expected:** Layout adapts properly at all sizes

---

### Step 5: Test API Integration

#### Check Browser Console

1. **Open DevTools** (F12)
2. **Go to Console tab**
3. **Login successfully**
4. **Check for:**
   - No CORS errors
   - Successful API calls to `/token`
   - Successful API calls to `/api/dashboard/stats`

#### Check Network Tab

1. **Open DevTools** (F12)
2. **Go to Network tab**
3. **Login successfully**
4. **Check:**
   - `POST /token` - Status 200
   - `GET /api/dashboard/stats` - Status 200
   - Request headers include `Authorization: Bearer <token>`

#### Check localStorage

1. **Open DevTools** (F12)
2. **Go to Application tab** (Chrome) or **Storage tab** (Firefox)
3. **Click localStorage** → `http://localhost:5173`
4. **Check for:**
   - `access_token` - JWT token string
   - `username` - Your username
   - `user_role` - admin

---

## 🧪 Run Automated Tests

In the frontend directory:

```bash
npm run test
```

**Expected:** All tests pass ✓

---

## 🐛 Troubleshooting

### Issue: CORS Error in Browser Console

**Error:** `Access to XMLHttpRequest at 'http://localhost:8000/token' from origin 'http://localhost:5173' has been blocked by CORS policy`

**Solution:** Backend CORS is already configured. Restart the backend server.

### Issue: Cannot Connect to Backend

**Error:** `Network Error` or `ERR_CONNECTION_REFUSED`

**Solution:** 
1. Check backend is running on port 8000
2. Visit `http://localhost:8000/docs` to verify
3. Check for port conflicts

### Issue: npm install fails

**Error:** Various npm errors

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules if exists
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

### Issue: Dashboard shows 0 for all stats

**Reason:** This is normal if you have no data in the database yet.

**Solution:** This is expected behavior. The stats will update when you add employees and data.

### Issue: Login works but dashboard is blank

**Check:**
1. Browser console for errors
2. Network tab for failed API calls
3. Backend logs for errors

---

## ✅ Success Criteria

You've successfully tested the application if:

- ✅ Login page loads with proper styling
- ✅ Invalid credentials show error message
- ✅ Valid credentials redirect to dashboard
- ✅ Dashboard shows stats cards (even if 0)
- ✅ Navbar shows user info and logout button
- ✅ Sidebar shows navigation menu
- ✅ Logout clears session and redirects to login
- ✅ Protected routes redirect to login when not authenticated
- ✅ No CORS errors in console
- ✅ Token persists across page refreshes
- ✅ Responsive design works on mobile/tablet/desktop

---

## 📸 Screenshots to Verify

Take screenshots of:
1. Login page
2. Dashboard with stats
3. Browser console (no errors)
4. Network tab showing successful API calls
5. localStorage with tokens

---

## 🎉 Next Steps After Testing

Once testing is complete:

1. **Add more features** (Phase 2):
   - Employee management
   - Attendance tracking
   - Salary calculation UI
   - Reports

2. **Deploy to production:**
   - Follow deployment guide in README.md
   - Update environment variables
   - Deploy backend and frontend

3. **Add more test users:**
   - Create HR users
   - Create employee users
   - Test role-based access

---

**Happy Testing! 🚀**
