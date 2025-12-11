# Fix Git Secrets - Action Required

## ⚠️ CRITICAL: Your Firebase credentials were exposed in Git!

GitHub blocked your push because it detected Google Cloud Service Account credentials.

## 🔒 What I've Done:
1. ✅ Removed credentials from `Creds.md` (now has instructions only)
2. ✅ Updated `scripts/create_firestore_indexes.js` to load from external file
3. ✅ Updated `.gitignore` to prevent future credential commits

## 🚨 What YOU Must Do NOW:

### Step 1: Revoke the Exposed Credentials
The private key in your commits is now public. You MUST revoke it:

1. Go to: https://console.firebase.google.com/project/rekhas-kitchen/settings/serviceaccounts/adminsdk
2. Find the service account: `firebase-adminsdk-fbsvc@rekhas-kitchen.iam.gserviceaccount.com`
3. Delete the exposed key (ID: `e0ff2674924c6935d03d984debd6898b7095b57c`)
4. Generate a NEW service account key
5. Download it as `service-account-key.json` in your project root (it's in .gitignore)

### Step 2: Rotate Your API Keys
Since API keys were also exposed:

1. Go to: https://console.cloud.google.com/apis/credentials?project=rekhas-kitchen
2. Delete or restrict these keys:
   - `AIzaSyDMOLXXBkeYjuL3kx_OlMGeKDT0bmJQUQg` (Firebase)
   - `AIzaSyDao7MoiTCUA_q6DKvCBIA8TLuGKDnCBBk` (Maps)
3. Generate NEW keys with proper restrictions
4. Update your `.env.local` files with new keys

### Step 3: Clean Git History

Run these commands to remove secrets from Git history:

```powershell
# Remove the files from Git history
git rm --cached Creds.md
git rm --cached scripts/create_firestore_indexes.js

# Commit the cleaned versions
git add Creds.md scripts/create_firestore_indexes.js .gitignore
git commit -m "security: Remove exposed credentials and update security practices"

# Force push to overwrite the remote (this rewrites history)
git push -f origin main
```

### Step 4: Verify on GitHub
After pushing, check that the secrets are gone:
https://github.com/CodeRohanDev/rekhas-kitchen/blob/main/Creds.md

## 📝 Going Forward:

### Store Credentials Properly:

1. **For Next.js apps**: Use `.env.local` files (already in .gitignore)
2. **For scripts**: Use `service-account-key.json` (already in .gitignore)
3. **NEVER** commit actual credentials to Git

### Example `.env.local` structure:
```
NEXT_PUBLIC_FIREBASE_API_KEY=your_new_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=rekhas-kitchen.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=rekhas-kitchen
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_new_maps_key
```

## ✅ Checklist:
- [ ] Revoked exposed service account key
- [ ] Generated new service account key
- [ ] Rotated Firebase API key
- [ ] Rotated Google Maps API key
- [ ] Updated all `.env.local` files
- [ ] Cleaned Git history
- [ ] Force pushed to GitHub
- [ ] Verified secrets are removed on GitHub

## 🆘 Need Help?
If you're unsure about any step, ask before proceeding!
