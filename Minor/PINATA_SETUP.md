# Pinata Setup Guide - Fix 401 Error

## Problem: 401 Unauthorized Error

If you're seeing `POST /api/ipfs/upload 401`, it means Pinata is rejecting your authentication.

## Solution Steps

### 1. Get Your Pinata JWT Token

1. Go to: **https://app.pinata.cloud/developers/api-keys**
2. Sign up or log in to Pinata (free account available)
3. Click **"New Key"** button
4. Fill in:
   - **Key Name:** "Hackathon Platform" (or any name)
   - **Permissions:** Enable:
     - ✅ `pinFileToIPFS`
     - ✅ `pinJSONToIPFS`
5. Click **"Create"**
6. **IMPORTANT:** Copy the JWT token immediately (it starts with `eyJ...`)
   - ⚠️ The token is only shown once!

### 2. Add to .env.local

1. Open `.env.local` file in the project root
2. Find the line: `PINATA_JWT=your_pinata_jwt_token_here`
3. Replace `your_pinata_jwt_token_here` with your actual JWT token
4. Save the file

Example:
```env
PINATA_JWT=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiJkMz...
```

### 3. Restart Next.js Dev Server

**IMPORTANT:** After adding/updating environment variables, you MUST restart the Next.js server:

1. Stop the current dev server (Ctrl+C in the terminal)
2. Start it again: `npm run dev`

Environment variables are only loaded when the server starts!

### 4. Verify It Works

1. Try uploading a file in the app
2. Check the browser console for errors
3. If still getting 401, verify:
   - Token is correct (no extra spaces)
   - Token hasn't expired
   - Server was restarted after adding the token

## Common Issues

### Issue: "PINATA_JWT not configured"
- **Cause:** Token not in .env.local or server not restarted
- **Fix:** Add token to .env.local and restart server

### Issue: "401 Unauthorized"
- **Cause:** Invalid or expired JWT token
- **Fix:** Get a new token from Pinata and update .env.local

### Issue: Token works but upload fails
- **Cause:** Token might not have correct permissions
- **Fix:** Ensure `pinFileToIPFS` and `pinJSONToIPFS` are enabled

## Quick Checklist

- [ ] Pinata account created
- [ ] API key created with correct permissions
- [ ] JWT token copied
- [ ] Token added to `.env.local` (no quotes, no spaces)
- [ ] Next.js dev server restarted
- [ ] Test upload works

## Need Help?

- Pinata Docs: https://docs.pinata.cloud
- API Keys: https://app.pinata.cloud/developers/api-keys
- Support: Check Pinata dashboard for support options

