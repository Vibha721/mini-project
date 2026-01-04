# 🔍 Debug Login Issues

## Step 1: Check Backend Server
Open a terminal and run:
```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"1by23cs265@bmsit.in","password":"test123"}'
```

**Expected:** You should see `{"success":true,"token":"..."}`

If you see an error, the backend isn't working.

## Step 2: Check Browser Console
1. Open your browser
2. Press **F12** to open Developer Tools
3. Go to the **Console** tab
4. Try to log in
5. Look for messages starting with:
   - 🔐 Attempting login
   - 📡 Login response status
   - ❌ or 💥 (errors)

## Step 3: Check Network Tab
1. In Developer Tools, go to **Network** tab
2. Try to log in
3. Look for a request to `/api/auth/login`
4. Click on it and check:
   - **Status Code** (should be 200)
   - **Response** tab (should show JSON with `success: true`)

## Step 4: Common Issues

### Issue: "Cannot connect to server"
**Fix:** Make sure backend is running:
```bash
cd backend
npm run dev
```

### Issue: "Invalid credentials"
**Fix:** Password is `test123` for email `1by23cs265@bmsit.in`

### Issue: Request stuck on "Signing in..."
**Fix:** 
1. Refresh the page (F5)
2. Check browser console for errors
3. Wait 15 seconds - safety timeout should reset it

## Step 5: Test Direct Login
Run this in terminal:
```bash
cd backend
node scripts/test-login-direct.js
```

This will test the login endpoint directly.


