# Authentication Testing Guide

## Prerequisites

### 1. Verify Environment Variables
- [ ] Check that `.env.local` exists in the project root
- [ ] Verify it contains:
  ```env
  NEXT_PUBLIC_SUPABASE_URL=https://londlfmqjomdskgmrgeo.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
  SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
  ```
- [ ] Ensure all values are filled in (no placeholders)

### 2. Configure Supabase Dashboard

#### 2.1 URL Configuration
1. Go to [Supabase Dashboard](https://dashboard.supabase.com)
2. Select your project
3. Navigate to **Authentication → URL Configuration**
4. Set **Site URL**: `http://localhost:3000`
5. Add **Redirect URLs** (one per line):
   ```
   http://localhost:3000/auth/callback
   http://localhost:3000/auth/reset-password
   http://localhost:3000
   ```
6. Click **Save**

#### 2.2 Email Provider Settings
1. Go to **Authentication → Providers**
2. Ensure **Email** provider is enabled
3. (Optional) Configure email templates if needed
4. (Optional) Set up custom SMTP if you want custom emails

#### 2.3 Email Confirmation (Optional)
1. Go to **Authentication → Settings**
2. Under **Email Auth**, you can:
   - Enable/disable "Confirm email" (recommended: enabled for production)
   - For testing, you may want to disable this temporarily

---

## Step-by-Step Testing

### Test 1: Start the Development Server

**Steps:**
1. Open terminal in project root
2. Run: `npm run dev`
3. Wait for server to start (you should see "Ready on http://localhost:3000")
4. Open browser and navigate to `http://localhost:3000`

**Expected Result:**
- Server starts without errors
- Home page loads successfully
- No console errors in browser

**If errors occur:**
- Check that all dependencies are installed: `npm install`
- Verify `.env.local` file exists and has correct values
- Check terminal for specific error messages

---

### Test 2: Sign Up Flow

**Steps:**
1. Navigate to `http://localhost:3000/auth/signup`
2. Fill in the form:
   - **Email**: Use a test email (e.g., `test@example.com`)
   - **Password**: Enter a password (minimum 6 characters)
   - **Confirm Password**: Re-enter the same password
3. Click **Sign Up** button

**Expected Results:**
- Form validates inputs (email format, password match, etc.)
- Success message appears: "Account created successfully! Redirecting..."
- You are redirected to home page (`/`)
- No console errors

**Test Cases:**
- ✅ Valid email and password → Should succeed
- ❌ Invalid email format → Should show error
- ❌ Password < 6 characters → Should show error
- ❌ Passwords don't match → Should show error
- ❌ Empty fields → Should show error
- ❌ Email already exists → Should show error

**Verify in Supabase Dashboard:**
1. Go to **Authentication → Users**
2. You should see the new user listed
3. Check that email matches what you entered
4. Note the user ID (UUID)

**Troubleshooting:**
- If email confirmation is enabled, check your email inbox
- Check browser console for errors
- Verify Supabase project is active (not paused)

---

### Test 3: Sign In Flow (Email/Password)

**Steps:**
1. Navigate to `http://localhost:3000/auth/signin`
2. Fill in the form:
   - **Email**: Use the email you signed up with
   - **Password**: Enter the correct password
3. Click **Sign In** button

**Expected Results:**
- Form submits successfully
- You are redirected to home page (or the page you came from)
- No error messages
- Session is created and stored

**Test Cases:**
- ✅ Correct email and password → Should succeed and redirect
- ❌ Wrong password → Should show "Invalid email or password"
- ❌ Wrong email → Should show "Invalid email or password"
- ❌ Empty fields → Should show validation error

**Verify Session:**
1. Open browser DevTools (F12)
2. Go to **Application** tab → **Cookies**
3. Look for cookies starting with `sb-` (Supabase session cookies)
4. You should see cookies like:
   - `sb-<project-ref>-auth-token`
   - `sb-<project-ref>-auth-token-code-verifier`

**Verify in Code:**
Create a test page to check auth state:
```tsx
// src/pages/test-auth.tsx
import { useAuth } from "~/contexts/AuthContext";

export default function TestAuth() {
  const { user, session, loading, initialized } = useAuth();

  if (!initialized || loading) {
    return <div>Loading auth state...</div>;
  }

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Auth Test Page</h1>
      {user ? (
        <div>
          <h2>✅ Authenticated</h2>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>User ID:</strong> {user.id}</p>
          <p><strong>Session:</strong> {session ? "Active" : "None"}</p>
        </div>
      ) : (
        <div>
          <h2>❌ Not Authenticated</h2>
          <p>Please sign in to see your information.</p>
        </div>
      )}
    </div>
  );
}
```
Visit `http://localhost:3000/test-auth` to verify.

---

### Test 4: Sign In with Magic Link

**Steps:**
1. Navigate to `http://localhost:3000/auth/signin`
2. Check the box: "Sign in with magic link (passwordless)"
3. Enter your email address
4. Click **Send Magic Link** button

**Expected Results:**
- Success message: "Magic link sent! Check your email."
- Email is sent to the provided address
- Email contains a link to authenticate

**Email Link:**
1. Check your email inbox (and spam folder)
2. Open the email from Supabase
3. Click the magic link in the email
4. You should be redirected to `http://localhost:3000/auth/callback`
5. Then redirected to home page
6. You should be signed in

**Test Cases:**
- ✅ Valid email → Should send email
- ❌ Invalid email format → Should show error
- ❌ Non-existent email → Should still send (for security, doesn't reveal if email exists)

**Troubleshooting:**
- Check spam folder
- Verify redirect URLs in Supabase dashboard
- Check email provider settings in Supabase
- Verify callback page is working

---

### Test 5: Sign Out Flow

**Steps:**
1. Ensure you are signed in (from previous tests)
2. Create a simple sign out button or use the test page:
```tsx
// Add to test-auth.tsx
import { useAuth } from "~/contexts/AuthContext";

export default function TestAuth() {
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    const { error } = await signOut();
    if (error) {
      console.error("Sign out error:", error);
    } else {
      console.log("Signed out successfully");
    }
  };

  return (
    <div>
      {user ? (
        <>
          <p>Logged in as: {user.email}</p>
          <button onClick={handleSignOut}>Sign Out</button>
        </>
      ) : (
        <p>Not logged in</p>
      )}
    </div>
  );
}
```
3. Click **Sign Out** button

**Expected Results:**
- Session is cleared
- Cookies are removed
- User is redirected or state updates
- `user` becomes `null` in auth context

**Verify:**
1. Check browser cookies (should be removed)
2. Refresh page (should remain signed out)
3. Try accessing protected route (should redirect to sign in)

---

### Test 6: Forgot Password Flow

**Steps:**
1. Navigate to `http://localhost:3000/auth/forgot-password`
2. Enter your email address
3. Click **Send Reset Link** button

**Expected Results:**
- Success message: "Password reset email sent! Check your inbox."
- Email is sent with reset link

**Email Link:**
1. Check your email inbox
2. Open the password reset email
3. Click the reset link
4. You should be redirected to `http://localhost:3000/auth/reset-password`
5. URL should contain token/hash parameters

**Test Cases:**
- ✅ Valid email → Should send email
- ❌ Invalid email format → Should show error
- ❌ Empty email → Should show validation error

---

### Test 7: Reset Password Flow

**Steps:**
1. After clicking reset link from email (Test 6)
2. You should be on `/auth/reset-password` page
3. Enter new password
4. Confirm new password
5. Click **Update Password** button

**Expected Results:**
- Success message: "Password updated successfully! Redirecting to sign in..."
- Redirected to `/auth/signin` after 2 seconds
- Password is updated in Supabase

**Verify:**
1. Try signing in with old password → Should fail
2. Try signing in with new password → Should succeed

**Test Cases:**
- ✅ Matching passwords (≥6 chars) → Should succeed
- ❌ Passwords don't match → Should show error
- ❌ Password < 6 characters → Should show error
- ❌ Empty fields → Should show error
- ❌ Invalid/expired token → Should show error

**Troubleshooting:**
- If token is invalid, request a new reset link
- Check that redirect URL in Supabase matches your callback URL
- Verify token hasn't expired (usually 1 hour)

---

### Test 8: Protected Routes (Server-Side)

**Steps:**
1. Create a protected page:
```tsx
// src/pages/dashboard.tsx
import { requireAuth } from "~/lib/auth/protect";
import type { GetServerSideProps } from "next";

export default function Dashboard({ user }: { user: any }) {
  return (
    <div style={{ padding: "2rem" }}>
      <h1>Dashboard</h1>
      <p>Welcome, {user.email}!</p>
      <p>This is a protected route.</p>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = requireAuth(
  async (context, user) => {
    return {
      props: {
        user,
      },
    };
  }
);
```

2. **While NOT signed in:**
   - Navigate to `http://localhost:3000/dashboard`
   - Should redirect to `/auth/signin?redirect=/dashboard`

3. **While signed in:**
   - Navigate to `http://localhost:3000/dashboard`
   - Should show the dashboard page
   - Should display user email

**Expected Results:**
- Unauthenticated users are redirected to sign in
- Authenticated users can access the page
- User data is available in the component

**Test Cases:**
- ✅ Authenticated user → Can access page
- ❌ Unauthenticated user → Redirected to sign in
- ✅ After sign in → Redirected back to original page

---

### Test 9: Protected Routes (Client-Side)

**Steps:**
1. Create a client-side protected page:
```tsx
// src/pages/profile.tsx
import { ProtectedRoute } from "~/components/auth/ProtectedRoute";
import { useAuth } from "~/contexts/AuthContext";

function ProfileContent() {
  const { user } = useAuth();
  
  return (
    <div style={{ padding: "2rem" }}>
      <h1>Profile</h1>
      <p>Email: {user?.email}</p>
      <p>User ID: {user?.id}</p>
    </div>
  );
}

export default function Profile() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}
```

2. **While NOT signed in:**
   - Navigate to `http://localhost:3000/profile`
   - Should show loading state briefly
   - Should redirect to `/auth/signin?redirect=/profile`

3. **While signed in:**
   - Navigate to `http://localhost:3000/profile`
   - Should show profile page with user info

**Expected Results:**
- Loading state while checking auth
- Redirect if not authenticated
- Render content if authenticated

---

### Test 10: Middleware Protection

**Steps:**
1. Ensure middleware is set up (already created in `src/middleware.ts`)
2. **While NOT signed in:**
   - Try accessing `http://localhost:3000/dashboard`
   - Should redirect to sign in immediately (before page loads)
   - Check Network tab - should see redirect response

3. **While signed in:**
   - Try accessing `http://localhost:3000/dashboard`
   - Should load normally
   - Session should be refreshed automatically

4. **Test auth route redirect:**
   - While signed in, visit `http://localhost:3000/auth/signin`
   - Should redirect to home page (since already authenticated)

**Expected Results:**
- Middleware intercepts requests
- Protected routes redirect before rendering
- Auth routes redirect if already authenticated
- Session is refreshed automatically

**Verify in Network Tab:**
1. Open DevTools → Network tab
2. Try accessing protected route while signed out
3. Should see 307/308 redirect to `/auth/signin`
4. Check response headers for redirect location

---

### Test 11: Session Persistence

**Steps:**
1. Sign in to your account
2. Verify you're authenticated (check test page or dashboard)
3. **Refresh the page** (F5 or Ctrl+R)
4. Check that you're still signed in

**Expected Results:**
- Session persists after page refresh
- User data is still available
- No need to sign in again

**Test Cases:**
- ✅ Page refresh → Session persists
- ✅ Close and reopen browser → Session persists (if cookies are persistent)
- ✅ Navigate to different pages → Session persists
- ✅ Wait for token refresh → Session auto-refreshes

**Verify:**
- Check cookies are still present after refresh
- Check auth context still has user data
- Try accessing protected route (should work)

---

### Test 12: Auth State Changes

**Steps:**
1. Open browser DevTools Console
2. Sign in to your account
3. Watch console for any auth state change logs
4. Sign out
5. Watch console again

**Expected Results:**
- Auth context updates automatically
- Components using `useAuth` re-render
- No manual refresh needed

**Test with Multiple Tabs:**
1. Open two browser tabs
2. Sign in on tab 1
3. Check tab 2 - should also show signed in (if using same browser session)
4. Sign out on tab 1
5. Check tab 2 - should also show signed out

---

### Test 13: Error Handling

**Test Invalid Credentials:**
1. Go to sign in page
2. Enter wrong email or password
3. Click Sign In

**Expected:**
- Error message appears: "Invalid email or password"
- Form doesn't submit
- User can try again

**Test Network Errors:**
1. Disconnect internet
2. Try to sign in
3. Should show network error

**Test Expired Session:**
1. Sign in
2. Manually delete cookies in DevTools
3. Try accessing protected route
4. Should redirect to sign in

---

## Complete Test Checklist

### Basic Functionality
- [ ] Server starts without errors
- [ ] Home page loads
- [ ] Sign up page loads
- [ ] Sign in page loads
- [ ] Forgot password page loads
- [ ] Reset password page loads

### Sign Up
- [ ] Can create new account with valid email/password
- [ ] Validation works (email format, password length, match)
- [ ] Error messages display correctly
- [ ] Success message appears
- [ ] Redirects after successful signup
- [ ] User appears in Supabase dashboard

### Sign In
- [ ] Can sign in with correct credentials
- [ ] Error on wrong credentials
- [ ] Session is created
- [ ] Cookies are set
- [ ] Redirects after successful sign in
- [ ] Can sign in with magic link
- [ ] Magic link email is received

### Sign Out
- [ ] Can sign out successfully
- [ ] Session is cleared
- [ ] Cookies are removed
- [ ] Redirects appropriately

### Password Reset
- [ ] Can request password reset
- [ ] Reset email is received
- [ ] Can reset password with valid token
- [ ] New password works for sign in
- [ ] Old password no longer works

### Protected Routes
- [ ] Server-side protection works
- [ ] Client-side protection works
- [ ] Unauthenticated users are redirected
- [ ] Authenticated users can access
- [ ] Redirect URL is preserved

### Middleware
- [ ] Protects routes at edge
- [ ] Redirects unauthenticated users
- [ ] Redirects authenticated users from auth pages
- [ ] Session refresh works

### Session Management
- [ ] Session persists on page refresh
- [ ] Session persists across navigation
- [ ] Auth state updates automatically
- [ ] Multiple tabs stay in sync

### Error Handling
- [ ] Invalid credentials show error
- [ ] Network errors are handled
- [ ] Expired sessions redirect
- [ ] Invalid tokens are handled

---

## Troubleshooting Common Issues

### Issue: "Invalid API key" or "Invalid URL"
**Solution:**
- Check `.env.local` file exists
- Verify environment variables are correct
- Restart dev server after changing `.env.local`
- Check for typos in URLs/keys

### Issue: Redirect not working
**Solution:**
- Check Supabase dashboard → Authentication → URL Configuration
- Ensure redirect URLs match exactly (including http/https)
- Verify callback page exists (`/auth/callback`)
- Check middleware configuration

### Issue: Email not received
**Solution:**
- Check spam folder
- Verify email provider is enabled in Supabase
- Check Supabase logs for email sending errors
- Verify email address is correct
- For development, check Supabase dashboard → Authentication → Users → Email logs

### Issue: Session not persisting
**Solution:**
- Check browser cookies are enabled
- Verify cookies are being set (DevTools → Application → Cookies)
- Check cookie domain/path settings
- Ensure middleware is working
- Check for CORS issues

### Issue: Protected route not redirecting
**Solution:**
- Verify middleware is in `src/middleware.ts` (not `src/middleware.js`)
- Check middleware matcher configuration
- Verify route path matches middleware pattern
- Check browser console for errors

### Issue: TypeScript errors
**Solution:**
- Run `npm run typecheck` to see all errors
- Ensure all imports are correct
- Check that types are properly imported
- Verify `tsconfig.json` paths are correct

---

## Next Steps After Testing

Once all tests pass:
1. ✅ Authentication is working correctly
2. ✅ Ready to move to Phase 5 (Database & Profile Management)
3. ✅ Can start building app features with auth protection
4. ✅ Ready for production deployment (after adding production URLs)

---

## Quick Test Script

Run this in browser console on any page to check auth state:

```javascript
// Check if Supabase client is available
console.log('Testing auth...');

// Check cookies
const cookies = document.cookie;
console.log('Cookies:', cookies);

// Check for Supabase cookies
const supabaseCookies = cookies.split(';').filter(c => c.includes('sb-'));
console.log('Supabase cookies:', supabaseCookies);
```

---

## Support Resources

- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Next.js Middleware Docs](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [Supabase Dashboard](https://dashboard.supabase.com)
