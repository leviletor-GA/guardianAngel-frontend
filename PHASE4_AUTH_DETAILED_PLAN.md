# Phase 4: Authentication Setup - Detailed Plan

## Overview
This phase sets up complete authentication functionality including sign up, login, logout, session management, and protected routes.

---

## Step 1: Configure Supabase Auth Settings

### 1.1 Enable Auth Providers
- [ ] Go to Supabase Dashboard → Authentication → Providers
- [ ] Enable **Email** provider (default, usually already enabled)
- [ ] Configure email settings:
  - Enable email confirmations (optional but recommended)
  - Set email template customization
  - Configure SMTP (optional, uses Supabase default)

### 1.2 Configure Site URL & Redirect URLs
- [ ] Go to Authentication → URL Configuration
- [ ] Set **Site URL**: `http://localhost:3000` (for development)
- [ ] Add **Redirect URLs**:
  - `http://localhost:3000/auth/callback` (for OAuth callbacks)
  - `http://localhost:3000/auth/reset-password` (for password reset)
  - `http://localhost:3000` (for general redirects)
- [ ] Add production URLs when deploying:
  - `https://yourdomain.com/auth/callback`
  - `https://yourdomain.com/auth/reset-password`

### 1.3 Email Templates (Optional Customization)
- [ ] Go to Authentication → Email Templates
- [ ] Customize templates if needed:
  - Confirm signup
  - Magic Link
  - Change Email Address
  - Reset Password
  - Invite user

### 1.4 Session Settings
- [ ] Go to Authentication → Settings
- [ ] Configure session duration (default: 1 hour)
- [ ] Set refresh token rotation (recommended: enabled)
- [ ] Configure JWT expiry

---

## Step 2: Create Auth Utility Functions

### 2.1 Create Auth Utilities File
**File to create:** `src/lib/supabase/auth.ts`

**Functions to implement:**

#### `signUp(email: string, password: string)`
- Uses browser client
- Calls `supabase.auth.signUp()`
- Returns user and session data
- Handles email confirmation requirement

#### `signIn(email: string, password: string)`
- Uses browser client
- Calls `supabase.auth.signInWithPassword()`
- Returns user and session data
- Handles errors (invalid credentials, etc.)

#### `signInWithMagicLink(email: string)`
- Uses browser client
- Calls `supabase.auth.signInWithOtp()`
- Sends magic link to email
- Returns success status

#### `signOut()`
- Uses browser client
- Calls `supabase.auth.signOut()`
- Clears session and cookies
- Redirects to home page

#### `getSession()`
- Uses browser client
- Calls `supabase.auth.getSession()`
- Returns current session or null
- Used for checking auth state

#### `getUser()`
- Uses browser client
- Calls `supabase.auth.getUser()`
- Returns current user or null
- More reliable than getSession for checking auth

#### `onAuthStateChange(callback)`
- Uses browser client
- Calls `supabase.auth.onAuthStateChange()`
- Listens to auth state changes (sign in, sign out, token refresh)
- Returns unsubscribe function

#### `resetPassword(email: string)`
- Uses browser client
- Calls `supabase.auth.resetPasswordForEmail()`
- Sends password reset email
- Returns success status

#### `updatePassword(newPassword: string)`
- Uses browser client
- Calls `supabase.auth.updateUser()`
- Updates user password
- Requires valid session

#### `updateProfile(updates: { email?, full_name?, avatar_url? })`
- Uses browser client
- Calls `supabase.auth.updateUser()` for email
- Uses database client for profile updates
- Returns updated user data

---

## Step 3: Create Auth Context & Hooks

### 3.1 Create Auth Context
**File to create:** `src/contexts/AuthContext.tsx`

**Purpose:** Provide auth state and functions throughout the app

**State to manage:**
- `user`: Current user object or null
- `session`: Current session or null
- `loading`: Loading state (initial auth check)
- `initialized`: Whether auth state has been checked

**Functions to provide:**
- `signUp(email, password)`
- `signIn(email, password)`
- `signInWithMagicLink(email)`
- `signOut()`
- `resetPassword(email)`
- `updatePassword(newPassword)`
- `updateProfile(updates)`

**Implementation details:**
- Use `useEffect` to set up `onAuthStateChange` listener
- Initialize auth state on mount
- Handle session refresh automatically
- Provide loading states for UI feedback

### 3.2 Create Auth Hook
**File to create:** `src/hooks/useAuth.ts`

**Purpose:** Easy access to auth context

**Returns:**
```typescript
{
  user: User | null,
  session: Session | null,
  loading: boolean,
  initialized: boolean,
  signUp: (email: string, password: string) => Promise<...>,
  signIn: (email: string, password: string) => Promise<...>,
  signInWithMagicLink: (email: string) => Promise<...>,
  signOut: () => Promise<void>,
  resetPassword: (email: string) => Promise<...>,
  updatePassword: (newPassword: string) => Promise<...>,
  updateProfile: (updates: ProfileUpdates) => Promise<...>,
}
```

---

## Step 4: Integrate Auth Context into App

### 4.1 Update `_app.tsx`
- [ ] Import `AuthProvider` from `~/contexts/AuthContext`
- [ ] Wrap the app with `<AuthProvider>`
- [ ] Ensure it's the outermost provider (or after theme providers if you have them)

**Example structure:**
```tsx
<AuthProvider>
  <Component {...pageProps} />
</AuthProvider>
```

---

## Step 5: Create Auth Pages

### 5.1 Sign Up Page
**File to create:** `src/pages/auth/signup.tsx`

**Features:**
- Email input field
- Password input field (with strength indicator optional)
- Confirm password field
- Submit button
- Link to login page
- Error message display
- Success message/redirect after signup
- Handle email confirmation requirement

**Form validation:**
- Email format validation
- Password requirements (min length, etc.)
- Password match validation

### 5.2 Sign In Page
**File to create:** `src/pages/auth/signin.tsx`

**Features:**
- Email input field
- Password input field
- Submit button
- "Forgot password?" link
- "Sign up" link
- "Sign in with magic link" option
- Error message display
- Redirect to protected page or home after login

### 5.3 Magic Link Page
**File to create:** `src/pages/auth/magic-link.tsx` (optional, can be part of signin)

**Features:**
- Email input field
- Submit button
- Success message ("Check your email")
- Instructions for user

### 5.4 Password Reset Page
**File to create:** `src/pages/auth/reset-password.tsx`

**Features:**
- New password input field
- Confirm password field
- Submit button
- Handle password reset token from URL
- Success message
- Redirect to sign in after success

### 5.5 Request Password Reset Page
**File to create:** `src/pages/auth/forgot-password.tsx`

**Features:**
- Email input field
- Submit button
- Success message ("Check your email")
- Link back to sign in

### 5.6 Auth Callback Page (for OAuth)
**File to create:** `src/pages/auth/callback.tsx`

**Features:**
- Handle OAuth redirects
- Exchange code for session
- Redirect to appropriate page
- Show loading state
- Handle errors

---

## Step 6: Create Protected Route Utilities

### 6.1 Protected Route Helper for getServerSideProps
**File to create:** `src/lib/auth/protect.ts`

**Function:** `requireAuth(context)`

**Purpose:** Use in `getServerSideProps` to protect pages

**Implementation:**
- Get server Supabase client
- Check for valid session
- If no session, redirect to `/auth/signin`
- If session exists, return user data
- Pass user data to page component

**Usage example:**
```tsx
export const getServerSideProps = requireAuth(async (context, user) => {
  // user is guaranteed to exist here
  return { props: { user } };
});
```

### 6.2 Protected Route Component
**File to create:** `src/components/auth/ProtectedRoute.tsx`

**Purpose:** Client-side route protection

**Features:**
- Check auth state using `useAuth` hook
- Show loading spinner while checking
- Redirect to sign in if not authenticated
- Render children if authenticated
- Optional: redirect to original page after login

---

## Step 7: Create Auth UI Components

### 7.1 Auth Form Components
**Files to create:**
- `src/components/auth/AuthForm.tsx` - Base form component
- `src/components/auth/Input.tsx` - Styled input component
- `src/components/auth/Button.tsx` - Styled button component
- `src/components/auth/ErrorMessage.tsx` - Error display component

### 7.2 User Menu Component
**File to create:** `src/components/auth/UserMenu.tsx`

**Features:**
- Display user email/name
- Dropdown menu with:
  - Profile link
  - Settings link
  - Sign out button
- Avatar display (if available)

---

## Step 8: Create Middleware for Auth

### 8.1 Next.js Middleware
**File to create:** `src/middleware.ts`

**Purpose:** 
- Refresh user sessions automatically
- Protect routes at the edge
- Handle auth redirects

**Implementation:**
- Use middleware Supabase client
- Check for protected routes
- Refresh session if needed
- Redirect unauthenticated users
- Allow public routes (sign in, sign up, etc.)

**Protected routes pattern:**
- `/dashboard/**` - Requires auth
- `/profile/**` - Requires auth
- `/settings/**` - Requires auth

**Public routes:**
- `/auth/**` - Public (but redirect if already logged in)
- `/` - Public home page
- `/api/**` - API routes (handle separately)

---

## Step 9: Create Profile Management

### 9.1 Database Schema Design

#### 9.1.1 Create Profiles Table
**Action:** Run SQL in Supabase SQL Editor

**Table Structure:**
```sql
-- Create profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  username TEXT UNIQUE,
  bio TEXT,
  avatar_url TEXT,
  phone TEXT,
  website TEXT,
  location TEXT,
  date_of_birth DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for username lookups
CREATE INDEX profiles_username_idx ON profiles(username);

-- Create index for email lookups
CREATE INDEX profiles_email_idx ON profiles(email);
```

**Field Explanations:**
- `id`: Primary key, references `auth.users(id)` - automatically links to Supabase auth user
- `email`: User's email (can be synced from auth.users or kept separate)
- `full_name`: User's display name
- `username`: Unique username for @mentions, URLs, etc.
- `bio`: User biography/description
- `avatar_url`: URL to profile picture (can use Supabase Storage)
- `phone`: Optional phone number
- `website`: Optional personal website
- `location`: Optional location string
- `date_of_birth`: Optional date of birth
- `created_at`: Auto-set timestamp when profile is created
- `updated_at`: Auto-updated timestamp (see trigger below)

#### 9.1.2 Enable Row-Level Security (RLS)
```sql
-- Enable RLS on profiles table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
```

#### 9.1.3 Create RLS Policies

**Policy 1: Users can view their own profile**
```sql
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);
```

**Policy 2: Users can view public profiles (optional - for social features)**
```sql
CREATE POLICY "Anyone can view public profiles"
  ON profiles FOR SELECT
  USING (true);
```
*Note: Remove this if you want profiles to be private*

**Policy 3: Users can update their own profile**
```sql
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);
```

**Policy 4: Users can insert their own profile**
```sql
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);
```

**Policy 5: Users can delete their own profile (optional)**
```sql
CREATE POLICY "Users can delete own profile"
  ON profiles FOR DELETE
  USING (auth.uid() = id);
```

#### 9.1.4 Create Database Functions

**Function 1: Auto-create profile on user signup**
```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create profile when user signs up
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

**Function 2: Auto-update updated_at timestamp**
```sql
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at on profile updates
CREATE TRIGGER on_profile_updated
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
```

**Function 3: Sync email from auth.users (optional)**
```sql
CREATE OR REPLACE FUNCTION public.sync_user_email()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.profiles
  SET email = NEW.email
  WHERE id = NEW.id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to sync email when auth.users email changes
CREATE TRIGGER on_user_email_changed
  AFTER UPDATE OF email ON auth.users
  FOR EACH ROW
  WHEN (OLD.email IS DISTINCT FROM NEW.email)
  EXECUTE FUNCTION public.sync_user_email();
```

### 9.2 Create Profile Utility Functions

#### 9.2.1 Profile Service
**File to create:** `src/lib/supabase/profile.ts`

**Functions to implement:**

**`getProfile(userId?: string)`**
- Fetches profile from database
- If no userId provided, uses current authenticated user
- Returns profile data or null
- Handles errors gracefully

**`updateProfile(updates: ProfileUpdates)`**
- Updates profile fields
- Validates input (username uniqueness, etc.)
- Returns updated profile
- Handles partial updates

**`checkUsernameAvailability(username: string)`**
- Checks if username is available
- Returns boolean
- Used for username validation

**`uploadAvatar(file: File)`**
- Uploads avatar to Supabase Storage (if using Storage)
- Returns public URL
- Handles file validation and errors

**`deleteAvatar()`**
- Removes avatar from Storage
- Updates profile to remove avatar_url

**Implementation example structure:**
```typescript
import { createClient } from "~/lib/supabase/client";
import type { Database } from "~/types/supabase";

type Profile = Database['public']['tables']['profiles']['row'];
type ProfileUpdate = Database['public']['tables']['profiles']['update'];

export async function getProfile(userId?: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const targetUserId = userId || user?.id;
  
  if (!targetUserId) {
    throw new Error("No user ID provided and user is not authenticated");
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', targetUserId)
    .single();

  if (error) throw error;
  return data;
}

export async function updateProfile(updates: ProfileUpdate) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error("User must be authenticated to update profile");
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ... other functions
```

### 9.3 Create Profile Page Components

#### 9.3.1 Main Profile Page
**File to create:** `src/pages/profile/index.tsx`

**Features:**
- **View Mode:**
  - Display user avatar (with fallback)
  - Display user information (name, email, bio, etc.)
  - Display account creation date
  - "Edit Profile" button (switches to edit mode)

- **Edit Mode:**
  - Editable form with current values pre-filled
  - Fields: full_name, username, bio, phone, website, location, date_of_birth
  - "Save" and "Cancel" buttons
  - Form validation
  - Success/error messages
  - Loading states

- **Protected Route:**
  - Requires authentication
  - Redirects to sign in if not authenticated
  - Uses `requireAuth` helper or `ProtectedRoute` component

**Implementation approach:**
- Use `getServerSideProps` with `requireAuth` to fetch profile data
- Use client-side state for edit mode toggle
- Use `useAuth` hook for current user
- Use profile utility functions for updates

#### 9.3.2 Profile Settings Page (Alternative/Additional)
**File to create:** `src/pages/profile/settings.tsx`

**Features:**
- **Account Settings Section:**
  - Change email form
  - Change password form
  - Delete account option (with confirmation)

- **Profile Settings Section:**
  - Edit profile form (same as profile page)
  - Avatar upload/change
  - Privacy settings (if applicable)

- **Security Settings:**
  - Active sessions list
  - Sign out from all devices
  - Two-factor authentication (if implemented)

### 9.4 Create Profile Form Component

#### 9.4.1 Profile Form Component
**File to create:** `src/components/profile/ProfileForm.tsx`

**Props:**
- `initialData`: Initial profile data
- `onSubmit`: Callback when form is submitted
- `onCancel`: Callback when form is cancelled
- `loading`: Loading state

**Fields:**
- Full Name (text input)
- Username (text input with availability check)
- Bio (textarea)
- Phone (tel input)
- Website (url input)
- Location (text input)
- Date of Birth (date input)
- Avatar upload (file input with preview)

**Validation:**
- Full name: required, min 2 characters
- Username: required, alphanumeric + underscore/hyphen, unique
- Bio: max 500 characters
- Phone: valid phone format (optional)
- Website: valid URL format (optional)
- Date of birth: valid date, must be in past (optional)

**Features:**
- Real-time validation
- Username availability check (debounced)
- Image preview for avatar
- Error message display
- Success feedback

### 9.5 Create Profile Display Component

#### 9.5.1 Profile Card Component
**File to create:** `src/components/profile/ProfileCard.tsx`

**Features:**
- Display avatar (with fallback to initials)
- Display user name
- Display username (with @ prefix)
- Display bio
- Display additional info (location, website, etc.)
- "Edit" button (if viewing own profile)
- "Follow" button (if viewing other user's profile - optional)

### 9.6 Avatar Management

#### 9.6.1 Avatar Upload Component
**File to create:** `src/components/profile/AvatarUpload.tsx`

**Features:**
- Current avatar display
- Upload button
- File input (hidden, triggered by button)
- Image preview before upload
- Crop/resize functionality (optional, using library like react-image-crop)
- Progress indicator during upload
- Error handling
- Remove avatar option

**Implementation:**
- Upload to Supabase Storage bucket (e.g., `avatars`)
- Generate unique filename (user-id-timestamp.jpg)
- Update profile.avatar_url in database
- Handle file size limits (e.g., max 5MB)
- Validate file type (images only)

**Storage Setup (if using Supabase Storage):**
```sql
-- Create storage bucket for avatars
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true);

-- Create storage policy for avatars
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Anyone can view avatars"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'avatars' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
```

### 9.7 Email & Password Management

#### 9.7.1 Update Email Component
**File to create:** `src/components/profile/UpdateEmailForm.tsx`

**Features:**
- Current email display (read-only)
- New email input
- Confirm new email input
- Password confirmation (for security)
- Submit button
- Success/error messages
- Email verification reminder (if email change requires verification)

**Implementation:**
- Use `supabase.auth.updateUser({ email: newEmail })`
- Handle email verification flow
- Show success message
- Update profile table email field (via trigger or manually)

#### 9.7.2 Change Password Component
**File to create:** `src/components/profile/ChangePasswordForm.tsx`

**Features:**
- Current password input
- New password input
- Confirm new password input
- Password strength indicator
- Submit button
- Success/error messages

**Implementation:**
- Use `supabase.auth.updateUser({ password: newPassword })`
- Validate password strength
- Ensure passwords match
- Show success message

### 9.8 Profile Hooks

#### 9.8.1 useProfile Hook
**File to create:** `src/hooks/useProfile.ts`

**Purpose:** Easy access to profile data and operations

**Returns:**
```typescript
{
  profile: Profile | null,
  loading: boolean,
  error: Error | null,
  refresh: () => Promise<void>,
  updateProfile: (updates: ProfileUpdate) => Promise<void>,
  uploadAvatar: (file: File) => Promise<string>,
}
```

**Implementation:**
- Fetches profile on mount
- Provides loading and error states
- Provides update functions
- Handles cache invalidation

### 9.9 Server-Side Profile Helpers

#### 9.9.1 Profile Server Utilities
**File to create:** `src/lib/supabase/profile-server.ts`

**Functions for server-side operations:**

**`getProfileServer(userId: string)`**
- Uses server Supabase client
- For use in `getServerSideProps`
- Returns profile data

**`updateProfileServer(userId: string, updates: ProfileUpdate)`**
- Uses server Supabase client
- For use in API routes
- Returns updated profile

### 9.10 Testing Profile Management

#### 9.10.1 Profile Tests Checklist
- [ ] Profile is automatically created on user signup
- [ ] User can view their own profile
- [ ] User can update their profile fields
- [ ] Username uniqueness is enforced
- [ ] Profile validation works correctly
- [ ] Avatar upload works (if implemented)
- [ ] Avatar deletion works (if implemented)
- [ ] Email update works and requires verification
- [ ] Password change works
- [ ] Profile data persists after page refresh
- [ ] RLS policies prevent users from viewing/editing other profiles
- [ ] Updated_at timestamp updates automatically
- [ ] Email sync from auth.users works (if implemented)

### 9.11 Error Handling

#### 9.11.1 Profile Error Scenarios
- **Profile not found:** Show message, offer to create profile
- **Username taken:** Show error, suggest alternatives
- **Invalid input:** Show field-specific errors
- **Network error:** Show retry option
- **Permission denied:** Redirect or show error (RLS violation)
- **Storage upload failed:** Show error, allow retry

### 9.12 Performance Considerations

#### 9.12.1 Optimization Strategies
- **Cache profile data:** Use React Query or SWR for client-side caching
- **Optimistic updates:** Update UI immediately, sync with server
- **Lazy load avatar:** Load avatar after initial profile data
- **Debounce username check:** Don't check on every keystroke
- **Image optimization:** Resize/compress images before upload
- **Server-side caching:** Cache profile data in `getServerSideProps` if appropriate

---

## Step 10: Testing Checklist

### 10.1 Authentication Flow Tests
- [ ] User can sign up with email/password
- [ ] User receives confirmation email (if enabled)
- [ ] User can sign in with correct credentials
- [ ] User cannot sign in with wrong credentials (error shown)
- [ ] User can sign out
- [ ] Session persists on page refresh
- [ ] Session expires after configured time
- [ ] User can request password reset
- [ ] User can reset password with valid token
- [ ] Magic link sign in works (if implemented)

### 10.2 Protected Routes Tests
- [ ] Unauthenticated user redirected from protected routes
- [ ] Authenticated user can access protected routes
- [ ] Redirect to original page after login works
- [ ] Middleware refreshes session correctly

### 10.3 Profile Management Tests
- [ ] User can view their profile
- [ ] User can update their profile
- [ ] User can change password
- [ ] User can update email
- [ ] Profile is created automatically on signup

### 10.4 Error Handling Tests
- [ ] Network errors are handled gracefully
- [ ] Invalid credentials show appropriate error
- [ ] Expired sessions redirect to login
- [ ] Invalid tokens are handled

---

## File Structure After Phase 4

```
src/
  lib/
    supabase/
      client.ts          ✅ (already created)
      server.ts          ✅ (already created)
      middleware.ts      ✅ (already created)
      auth.ts            ⬅️ Create in Step 2
    auth/
      protect.ts         ⬅️ Create in Step 6.1
  contexts/
    AuthContext.tsx      ⬅️ Create in Step 3.1
  hooks/
    useAuth.ts           ⬅️ Create in Step 3.2
  components/
    auth/
      AuthForm.tsx       ⬅️ Create in Step 7.1
      Input.tsx           ⬅️ Create in Step 7.1
      Button.tsx          ⬅️ Create in Step 7.1
      ErrorMessage.tsx    ⬅️ Create in Step 7.1
      UserMenu.tsx        ⬅️ Create in Step 7.2
      ProtectedRoute.tsx ⬅️ Create in Step 6.2
  pages/
    auth/
      signup.tsx         ⬅️ Create in Step 5.1
      signin.tsx         ⬅️ Create in Step 5.2
      magic-link.tsx     ⬅️ Create in Step 5.3 (optional)
      reset-password.tsx ⬅️ Create in Step 5.4
      forgot-password.tsx ⬅️ Create in Step 5.5
      callback.tsx        ⬅️ Create in Step 5.6
    profile/
      index.tsx          ⬅️ Create in Step 9.3.1
      settings.tsx        ⬅️ Create in Step 9.3.2 (optional)
  components/
    profile/
      ProfileForm.tsx     ⬅️ Create in Step 9.4.1
      ProfileCard.tsx     ⬅️ Create in Step 9.5.1
      AvatarUpload.tsx    ⬅️ Create in Step 9.6.1
      UpdateEmailForm.tsx ⬅️ Create in Step 9.7.1
      ChangePasswordForm.tsx ⬅️ Create in Step 9.7.2
  hooks/
    useProfile.ts        ⬅️ Create in Step 9.8.1
  lib/
    supabase/
      profile.ts          ⬅️ Create in Step 9.2.1
      profile-server.ts   ⬅️ Create in Step 9.9.1
  middleware.ts          ⬅️ Create in Step 8.1
  pages/
    _app.tsx             ⬅️ Update in Step 4.1
```

---

## Implementation Order Recommendation

1. **Start with Step 1** - Configure Supabase dashboard settings
2. **Step 2** - Create basic auth utility functions
3. **Step 3** - Create AuthContext and useAuth hook
4. **Step 4** - Integrate AuthProvider into app
5. **Step 5** - Create sign in and sign up pages (basic versions)
6. **Step 6** - Create protected route utilities
7. **Step 7** - Create reusable UI components
8. **Step 8** - Add middleware for session management
9. **Step 9** - Add profile management (see detailed breakdown above)
10. **Step 10** - Test everything thoroughly

---

## Key Considerations

### Security
- Never expose service role key to client
- Always validate user input
- Use RLS policies for database access
- Sanitize user inputs
- Handle errors gracefully without exposing sensitive info

### User Experience
- Show loading states during auth operations
- Provide clear error messages
- Redirect users appropriately after auth actions
- Persist sessions across page refreshes
- Handle token refresh automatically

### Performance
- Use middleware for session refresh (edge)
- Cache user data appropriately
- Minimize auth state checks
- Use optimistic updates where possible

---

## Next Steps After Phase 4

Once authentication is complete, you can proceed to:
- **Phase 5**: Database & RLS (if not done during profile setup)
- **Phase 6**: Additional Next.js integrations
- **Phase 7**: TypeScript types generation
- **Phase 8**: Storage setup (for avatars, etc.)

---

## Resources

- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Supabase Auth Helpers for Next.js](https://supabase.com/docs/guides/auth/server-side/creating-a-client)
- [Next.js Middleware](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
