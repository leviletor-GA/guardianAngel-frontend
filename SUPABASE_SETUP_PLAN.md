# Supabase Integration Setup Plan

## Overview
This plan outlines the steps to integrate Supabase into your Next.js 15 (Pages Router) application with TypeScript and T3 Stack environment validation.

---

## Phase 1: Prerequisites & Project Setup

### 1.1 Create Supabase Project
- [ ] Go to [dashboard.supabase.com](https://dashboard.supabase.com) and create a new project
- [ ] Wait for the project to be fully provisioned (takes ~2 minutes)
- [ ] Note down your project credentials:
  - **Project URL** (e.g., `https://xxxxx.supabase.co`)
  - **Anon/Public Key** (publishable key, safe for client-side)
  - **Service Role Key** (secret, server-side only - NEVER expose to client)

### 1.2 Install Required Packages
```bash
npm install @supabase/supabase-js @supabase/ssr
```

**Packages explanation:**
- `@supabase/supabase-js`: Core Supabase client library
- `@supabase/ssr`: SSR helpers for Next.js (handles cookies, session management)

---

## Phase 2: Environment Variables Configuration

### 2.1 Update `src/env.js`
Add Supabase environment variables to your T3 env validation:

**Client-side variables** (exposed to browser):
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon/public key

**Server-side variables** (server-only):
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key (for admin operations)

### 2.2 Create `.env.local` file
Create a `.env.local` file in the project root (already in `.gitignore`):
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your-project-url-here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

---

## Phase 3: Supabase Client Setup

### 3.1 Create Client Utilities

**File structure to create:**
```
src/
  lib/
    supabase/
      client.ts          # Browser client
      server.ts          # Server-side client (for API routes, SSR)
      middleware.ts      # Middleware client (for Next.js middleware)
```

**Key considerations:**
- **Browser client**: For client-side components, uses anon key
- **Server client**: For API routes and SSR, uses cookies for session management
- **Middleware client**: For Next.js middleware, handles auth redirects

### 3.2 Implementation Details

**Browser Client (`client.ts`):**
- Simple singleton pattern
- Uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- For use in React components, hooks, client-side pages

**Server Client (`server.ts`):**
- Uses `@supabase/ssr` helpers
- Handles cookie-based session management
- For API routes (`/api/*`) and `getServerSideProps`

**Middleware Client (`middleware.ts`):**
- Uses `@supabase/ssr` for middleware
- Handles auth redirects and session refresh
- For Next.js middleware file

---

## Phase 4: Authentication Setup

### 4.1 Configure Auth in Supabase Dashboard
- [ ] Go to Authentication → Settings in Supabase dashboard
- [ ] Configure email/password provider (or other providers as needed)
- [ ] Set up redirect URLs:
  - Site URL: `http://localhost:3000` (development)
  - Redirect URLs: `http://localhost:3000/**` (development)
  - Add production URLs when deploying

### 4.2 Create Auth Utilities
**File to create:** `src/lib/supabase/auth.ts`

**Functions to implement:**
- `signUp(email, password)` - User registration
- `signIn(email, password)` - User login
- `signOut()` - User logout
- `getSession()` - Get current session
- `onAuthStateChange(callback)` - Listen to auth changes

### 4.3 Create Auth Context/Hooks (Optional but Recommended)
**File to create:** `src/contexts/AuthContext.tsx` or `src/hooks/useAuth.ts`

- Provides auth state throughout the app
- Handles session management
- Provides loading states

---

## Phase 5: Database & Row-Level Security (RLS)

### 5.1 Database Schema Planning
- [ ] Design your database schema
- [ ] Create tables in Supabase SQL Editor or via migrations
- [ ] Set up foreign key relationships to `auth.users` table

**Example: Profile table**
```sql
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 5.2 Enable Row-Level Security
- [ ] Enable RLS on all tables that need protection
- [ ] Create RLS policies for:
  - **SELECT**: Users can read their own data
  - **INSERT**: Users can create their own records
  - **UPDATE**: Users can update their own data
  - **DELETE**: Users can delete their own data (if needed)

**Example RLS Policy:**
```sql
-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Policy: Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);
```

### 5.3 Database Functions (Optional)
- [ ] Create database functions for complex operations
- [ ] Set up triggers (e.g., auto-create profile on user signup)

---

## Phase 6: Next.js Integration

### 6.1 Update `_app.tsx`
- Wrap app with AuthProvider (if using context)
- Initialize auth state on app load

### 6.2 Create Middleware (Optional)
**File to create:** `src/middleware.ts`

- Protect routes that require authentication
- Handle redirects for unauthenticated users
- Refresh sessions automatically

### 6.3 Create Protected Route Helper
**File to create:** `src/lib/auth/protect.ts`

- Utility function for `getServerSideProps` to check auth
- Redirects to login if not authenticated

---

## Phase 7: TypeScript Types

### 7.1 Generate Database Types
- [ ] Install Supabase CLI: `npm install -g supabase`
- [ ] Generate types: `supabase gen types typescript --project-id <your-project-id> > src/types/supabase.ts`
- [ ] Or use the Supabase dashboard to generate types

### 7.2 Use Types in Code
- Import and use generated types for type safety
- Create custom types for your app's data models

---

## Phase 8: Storage (Optional)

### 8.1 Set Up Storage Buckets
- [ ] Create storage buckets in Supabase dashboard
- [ ] Configure bucket policies (public/private)
- [ ] Set up RLS policies for storage

### 8.2 Create Storage Utilities
**File to create:** `src/lib/supabase/storage.ts`

- Upload files
- Get public/signed URLs
- Delete files

---

## Phase 9: Testing & Validation

### 9.1 Test Authentication Flow
- [ ] Test user signup
- [ ] Test user login
- [ ] Test user logout
- [ ] Test session persistence
- [ ] Test protected routes

### 9.2 Test Database Operations
- [ ] Test CRUD operations with RLS
- [ ] Verify users can only access their own data
- [ ] Test with authenticated and unauthenticated users

### 9.3 Test Environment Variables
- [ ] Verify env validation works
- [ ] Test that service role key is not exposed to client
- [ ] Verify build succeeds with all env vars

---

## Phase 10: Production Considerations

### 10.1 Environment Variables
- [ ] Set up environment variables in your hosting platform (Vercel, etc.)
- [ ] Use different Supabase projects for staging/production
- [ ] Update redirect URLs in Supabase dashboard for production

### 10.2 Security Checklist
- [ ] Verify service role key is never exposed to client
- [ ] Review all RLS policies
- [ ] Enable email confirmation if needed
- [ ] Set up rate limiting if needed
- [ ] Review CORS settings

### 10.3 Performance
- [ ] Consider connection pooling for server-side operations
- [ ] Implement proper error handling
- [ ] Add loading states for async operations

---

## File Structure Summary

After implementation, your structure should look like:

```
src/
  lib/
    supabase/
      client.ts          # Browser client
      server.ts          # Server client
      middleware.ts      # Middleware client
      auth.ts            # Auth utilities (optional)
      storage.ts         # Storage utilities (optional)
  contexts/
    AuthContext.tsx      # Auth context (optional)
  hooks/
    useAuth.ts           # Auth hook (optional)
  types/
    supabase.ts          # Generated Supabase types
  middleware.ts          # Next.js middleware (optional)
  env.js                 # Updated with Supabase vars
```

---

## Next Steps

1. Review this plan and confirm which features you need (Auth, Database, Storage, Realtime)
2. Start with Phase 1-3 (Installation, Env Setup, Client Setup)
3. Then proceed with Phase 4 (Authentication) if needed
4. Implement database schema and RLS (Phase 5)
5. Integrate with Next.js (Phase 6)
6. Add TypeScript types (Phase 7)
7. Test thoroughly (Phase 9)

---

## Resources

- [Supabase JavaScript Client Docs](https://supabase.com/docs/reference/javascript/v1)
- [Supabase Next.js Guide](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [Supabase Auth Guide](https://supabase.com/docs/guides/auth)
- [Supabase RLS Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [T3 Stack Env Variables](https://create.t3.gg/en/usage/env-variables)
