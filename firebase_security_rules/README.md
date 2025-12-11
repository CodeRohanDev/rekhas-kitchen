# 🔐 Firebase Security Rules

This folder contains production-ready security rules for all Firebase services.

## 📁 Files

1. **firestore.rules** - Cloud Firestore security rules
2. **storage.rules** - Cloud Storage security rules
3. **database.rules** - Realtime Database security rules
4. **firestore.indexes.json** - Composite indexes configuration

---

## 🚀 How to Deploy

### Option 1: Firebase Console (Manual)

#### Firestore Rules
1. Go to: https://console.firebase.google.com/project/rekhas-kitchen/firestore/rules
2. Copy content from `firestore.rules`
3. Paste and click "Publish"

#### Storage Rules
1. Go to: https://console.firebase.google.com/project/rekhas-kitchen/storage/rules
2. Copy content from `storage.rules`
3. Paste and click "Publish"

#### Realtime Database Rules
1. Go to: https://console.firebase.google.com/project/rekhas-kitchen/database/rules
2. Copy content from `database.rules`
3. Paste and click "Publish"

#### Firestore Indexes
1. Go to: https://console.firebase.google.com/project/rekhas-kitchen/firestore/indexes
2. Click "Add Index" for each index in `firestore.indexes.json`
3. Or use Firebase CLI (see Option 2)

### Option 2: Firebase CLI (Automated)

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize (if not done)
firebase init

# Deploy rules
firebase deploy --only firestore:rules
firebase deploy --only storage:rules
firebase deploy --only database:rules

# Deploy indexes
firebase deploy --only firestore:indexes
```

---

## 🔒 Security Features

### Firestore Rules
- **User Data Protection**: Users can only access their own data
- **Role-Based Access**: Admin, Staff, Delivery partner roles
- **Order Security**: Orders readable by involved parties only
- **Public Data**: Menu items, outlets are publicly readable
- **Immutable Records**: Wallet transactions, loyalty events can't be modified

### Storage Rules
- **Image Validation**: Only image files allowed
- **Size Limits**: 5MB max per file
- **User Uploads**: Users can only upload to their own folders
- **Public Read**: All uploaded images are publicly readable
- **Admin Control**: Admin can upload anywhere

### Realtime Database Rules
- **Live Location**: Only delivery partners can update their location
- **Location Validation**: Lat/lng bounds checking
- **Read Access**: Anyone can read delivery locations (for tracking)

---

## 🧪 Testing Rules

### Test in Firebase Console
1. Go to Rules tab
2. Click "Rules Playground"
3. Test different scenarios

### Test with Firebase Emulator
```bash
firebase emulators:start
```

---

## ⚠️ Important Notes

### Current Status
- ✅ Rules created and ready to deploy
- ⚠️ Currently using open rules (allow all) for development
- 🔒 Deploy these rules before production launch

### Development vs Production
**Development (Current):**
```javascript
allow read, write: if true;
```

**Production (Use these files):**
```javascript
allow read: if isAuthenticated();
allow write: if isOwner(userId);
```

### When to Deploy
- ✅ Now: Can deploy for testing (won't break development)
- ⚠️ Before Launch: MUST deploy before going live
- 🔄 After Changes: Redeploy when adding new collections

---

## 📋 Rule Highlights

### User Collections
- `users_customer_v1`: Users can read/write their own data
- `users_delivery_v1`: Delivery partners can update their profile
- `users_staff_v1`: Only admin can manage
- `users_admin_v1`: Only admin can access

### Order Management
- Customers: Can read their own orders
- Staff: Can read/update outlet orders
- Delivery: Can read/update assigned orders
- Admin: Full access

### Menu & Outlets
- Read: Public (anyone)
- Write: Admin and Staff only

### Wallet & Transactions
- Read: User can see their own transactions
- Write: Only admin/cloud functions (prevents fraud)

### Cart
- Read/Write: User can only access their own cart

---

## 🛡️ Security Best Practices

1. **Never allow public write** to user data
2. **Validate data types** in rules
3. **Use helper functions** for cleaner rules
4. **Test thoroughly** before deploying
5. **Monitor usage** in Firebase Console
6. **Update rules** when adding new features

---

## 📊 Index Performance

The composite indexes in `firestore.indexes.json` optimize these queries:

1. **User Order History**: userId + createdAt
2. **Outlet Orders**: outletId + status
3. **Active Orders Dashboard**: status + createdAt
4. **Delivery Orders**: deliveryId + createdAt
5. **Wallet History**: userId + createdAt
6. **Menu by Category**: outletId + categoryId
7. **Available Items**: outletId + isAvailable
8. **Outlet Reviews**: outletId + createdAt

---

## 🔄 Updating Rules

When adding new collections:

1. Add rules in `firestore.rules`
2. Add indexes if needed in `firestore.indexes.json`
3. Test in emulator
4. Deploy to production

---

## 📞 Support

- Firebase Rules Documentation: https://firebase.google.com/docs/rules
- Firestore Security: https://firebase.google.com/docs/firestore/security/get-started
- Storage Security: https://firebase.google.com/docs/storage/security

---

**Last Updated:** November 27, 2024  
**Status:** Ready to Deploy
