# 🚀 Firebase Deployment Guide

Complete guide to deploy all Firebase configurations.

---

## 🎯 Quick Deploy (Recommended)

### Prerequisites
1. Node.js installed
2. Firebase CLI installed
3. Logged into Firebase

### One-Command Deploy

```bash
# Install Firebase CLI (if not installed)
npm install -g firebase-tools

# Login to Firebase
firebase login

# Deploy everything
firebase deploy --only firestore:rules,storage:rules,database:rules,firestore:indexes
```

---

## 📋 Step-by-Step Guide

### Step 1: Install Firebase CLI

**Windows:**
```bash
npm install -g firebase-tools
```

**Verify installation:**
```bash
firebase --version
```

### Step 2: Login to Firebase

```bash
firebase login
```

This will open a browser window. Login with your Google account that has access to the `rekhas-kitchen` Firebase project.

### Step 3: Select Project

```bash
firebase use rekhas-kitchen
```

Or if project not found:
```bash
firebase projects:list
firebase use --add
# Select rekhas-kitchen from the list
```

### Step 4: Deploy Security Rules

**Deploy Firestore Rules:**
```bash
firebase deploy --only firestore:rules
```

**Deploy Storage Rules:**
```bash
firebase deploy --only storage:rules
```

**Deploy Realtime Database Rules:**
```bash
firebase deploy --only database:rules
```

**Deploy All Rules:**
```bash
firebase deploy --only firestore:rules,storage:rules,database:rules
```

### Step 5: Deploy Indexes

```bash
firebase deploy --only firestore:indexes
```

**Note:** Index creation may take a few minutes. You'll receive an email when complete.

### Step 6: Verify Deployment

Check Firebase Console:
- **Firestore Rules:** https://console.firebase.google.com/project/rekhas-kitchen/firestore/rules
- **Storage Rules:** https://console.firebase.google.com/project/rekhas-kitchen/storage/rules
- **Database Rules:** https://console.firebase.google.com/project/rekhas-kitchen/database/rules
- **Indexes:** https://console.firebase.google.com/project/rekhas-kitchen/firestore/indexes

---

## 🔧 Alternative: Manual Deployment

If you prefer not to use Firebase CLI:

### Firestore Rules (Manual)

1. Go to: https://console.firebase.google.com/project/rekhas-kitchen/firestore/rules
2. Copy content from `firebase_security_rules/firestore.rules`
3. Paste in the editor
4. Click "Publish"

### Storage Rules (Manual)

1. Go to: https://console.firebase.google.com/project/rekhas-kitchen/storage/rules
2. Copy content from `firebase_security_rules/storage.rules`
3. Paste in the editor
4. Click "Publish"

### Realtime Database Rules (Manual)

1. Go to: https://console.firebase.google.com/project/rekhas-kitchen/database/rules
2. Copy content from `firebase_security_rules/database.rules`
3. Paste in the editor
4. Click "Publish"

### Firestore Indexes (Manual)

1. Go to: https://console.firebase.google.com/project/rekhas-kitchen/firestore/indexes
2. Click "Add Index"
3. For each index in `firebase_security_rules/firestore.indexes.json`:
   - Select collection
   - Add fields with order (ASC/DESC)
   - Click "Create"
4. Repeat for all 10 indexes

---

## 📊 What Gets Deployed

### Firestore Rules
- User data protection
- Role-based access control
- Order security
- Wallet transaction immutability
- Public read for menu items

### Storage Rules
- Image validation (type and size)
- 5MB file size limit
- User-specific upload folders
- Public read access

### Realtime Database Rules
- Delivery location tracking
- Lat/lng validation
- Partner-only updates

### Firestore Indexes (10 total)
1. orders_v1: userId + createdAt
2. orders_v1: outletId + status
3. orders_v1: status + createdAt
4. orders_v1: deliveryId + createdAt
5. wallet_transactions_v1: userId + createdAt
6. menu_items_v1: outletId + categoryId
7. menu_items_v1: outletId + isAvailable
8. reviews_v1: outletId + createdAt
9. delivery_earnings_v1: deliveryId + date
10. support_tickets_v1: userId + createdAt

---

## ⚠️ Important Notes

### Current Status
- **Development:** Using open rules (allow all)
- **Production:** Must deploy secure rules before launch

### When to Deploy
- ✅ **Now:** Can deploy for testing
- ⚠️ **Before Launch:** MUST deploy before going live
- 🔄 **After Changes:** Redeploy when modifying rules

### Index Building
- Empty database: Instant
- With data: Few minutes to hours
- Email notification when complete
- Check status in Firebase Console

### Testing Rules
Before deploying to production:
1. Test in Firebase Console Rules Playground
2. Test with Firebase Emulator
3. Verify all app features work

---

## 🧪 Testing Before Deployment

### Test with Firebase Emulator

```bash
# Install emulators
firebase init emulators

# Start emulators
firebase emulators:start
```

This starts local Firebase services for testing without affecting production.

### Test Rules in Console

1. Go to Rules tab in Firebase Console
2. Click "Rules Playground"
3. Test different scenarios:
   - Authenticated user
   - Unauthenticated user
   - Different roles (customer, staff, admin)

---

## 🔄 Rollback

If something goes wrong:

### Rollback Rules
```bash
# View deployment history
firebase deploy:history

# Rollback to previous version
firebase rollback firestore:rules
firebase rollback storage:rules
firebase rollback database:rules
```

### Manual Rollback
1. Go to Firebase Console
2. Click "History" tab
3. Select previous version
4. Click "Restore"

---

## 📈 Monitoring

### Check Deployment Status
```bash
firebase deploy:status
```

### View Logs
```bash
firebase functions:log
```

### Monitor Usage
- Firebase Console → Usage tab
- Check read/write operations
- Monitor storage usage
- Track function invocations

---

## 🎯 Deployment Checklist

Before deploying to production:

- [ ] All rules tested locally
- [ ] Rules tested in emulator
- [ ] Rules tested in Console Playground
- [ ] Indexes configuration verified
- [ ] Backup current rules (if any)
- [ ] Team notified of deployment
- [ ] Monitoring set up
- [ ] Rollback plan ready

---

## 🚨 Troubleshooting

### Error: "Permission denied"
**Solution:** Make sure you're logged in with correct account
```bash
firebase logout
firebase login
```

### Error: "Project not found"
**Solution:** Select the correct project
```bash
firebase use rekhas-kitchen
```

### Error: "Rules syntax error"
**Solution:** Validate rules syntax
```bash
firebase deploy --only firestore:rules --debug
```

### Error: "Index already exists"
**Solution:** This is normal. Firebase will skip existing indexes.

---

## 📞 Support

- **Firebase CLI Docs:** https://firebase.google.com/docs/cli
- **Security Rules:** https://firebase.google.com/docs/rules
- **Firestore Indexes:** https://firebase.google.com/docs/firestore/query-data/indexing

---

## ✅ Post-Deployment

After successful deployment:

1. ✅ Verify rules in Firebase Console
2. ✅ Check index building status
3. ✅ Test app functionality
4. ✅ Monitor for errors
5. ✅ Update documentation

---

**Last Updated:** November 27, 2024  
**Status:** Ready to Deploy
