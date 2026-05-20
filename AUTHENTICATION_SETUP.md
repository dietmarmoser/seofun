
# Authentication Setup Guide

## Overview
This application supports two authentication methods:
1. **Email + Password** (Works out of the box)
2. **Google OAuth SSO** (Requires setup)

## Current Status
✅ Email + Password authentication is fully functional
⚠️ Google OAuth requires additional configuration

## Google OAuth Setup (Optional)

If you want to enable Google Sign-In, follow these steps:

### 1. Create Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to **Credentials** → **Create Credentials** → **OAuth Client ID**
5. Choose **Web application**
6. Add Authorized redirect URI:
   ```
   https://seo-analyze.abacusai.app/api/auth/callback/google
   ```
7. Copy the Client ID and Client Secret

### 2. Add Environment Variables

Add these to your `.env` file:

```bash
GOOGLE_OAUTH_CLIENT_ID=your_client_id_here
GOOGLE_OAUTH_CLIENT_SECRET=your_client_secret_here
```

### 3. Important Notes

- **Without Google OAuth credentials**, the Google sign-in button will still appear but won't work
- **Email + Password login** works independently and doesn't require any additional setup
- The application automatically detects if Google OAuth is configured

## Troubleshooting

### "Problem mit der Server-Konfiguration" Error

This error typically occurs when:
1. Google OAuth credentials are missing or invalid
2. The NEXTAUTH_SECRET environment variable is not set (auto-managed by the platform)

**Solution**: Either configure Google OAuth properly or simply use Email + Password authentication.

### Testing the Application

1. **Test Email + Password**:
   - Go to `/auth/signup`
   - Register a new account
   - Log in with your credentials

2. **Test Google OAuth** (only if configured):
   - Go to `/auth/signin`
   - Click "Google" button
   - Follow OAuth flow

## Security Notes

- Passwords are hashed using bcrypt
- Sessions are managed via JWT tokens
- The `NEXTAUTH_SECRET` is auto-managed by the platform in production
- All authentication routes are protected against common vulnerabilities
