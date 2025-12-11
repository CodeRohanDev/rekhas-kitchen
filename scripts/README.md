# 🔧 Firebase Setup Scripts

This folder contains scripts to automate Firebase configuration.

---

## 📁 Files

- `create_firestore_indexes.js` - Index creation guide script
- `package.json` - NPM dependencies and scripts
- `firebase.json` - Firebase CLI configuration (to be created)

---

## 🚀 Quick Setup

### Step 1: Install Dependencies

```bash
cd scripts
npm install
```

### Step 2: Run Index Creation Guide

```bash
npm run create-indexes
```

This will display all indexes that need to be created and show you how to create them.

---

## 📋 Available Scripts

### 1. Create Indexes Guide
```bash
npm run create-indexes
```
Shows all indexes and deployment instructions.

### 2. Deploy Security Rules
```bash
npm run deploy-rules
```
Deploys Firestore, Storage, and Realtime Database rules.

### 3. Deploy Indexes
```bash
npm run deploy-indexes
```
Deploys Firestore composite indexes.

### 4. Deploy Everything
```bash
npm run deploy-all
```
Deploys all rules and indexes at once.

---

## 🔥 Firebase CLI Setup (Recommended)

### Install Firebase CLI

```bash
npm install -g firebase-tools
```

### Login to Firebase

```bash
firebase login
```

### Initialize Firebase in Project Root

```bash
cd ..  # Go to project root
firebase init
```

Select:
- ✅ Firestore
- ✅ Storage
- ✅ Realtime Database

When prompted:
- Firestore rules: `firebase_security_rules/firestore.rules`
- Firestore indexes: `firebase_security_rules/firestore.indexes.json`
- Storage rules: `firebase_security_rules/storage.rules`
- Database rules: `firebase_security_rules/database.rules`

### Deploy Everything

```bash
firebase deploy --only firestore:rules,storage:rules,database:rules,firestore:indexes
```

---

## 📊 Indexes to Create

### 1. orders_v1 - User Order History
- **Fields:** userId (ASC) + createdAt (DESC)
- **Purpose:** Fetch user's orders sorted by date

### 2. orders_v1 - Outlet Orders by Status
- **Fields:** outletId (ASC) + status (ASC)
- **Purpose:** Filter outlet orders by status

### 3. orders_v1 - Active Orders Dashboard
- **Fields:** status (ASC) + createdAt (DESC)
- **Purpose:** Show all active orders

### 4. orders_v1 - Delivery Partner Orders
- **Fields:** deliveryId (ASC) + createdAt (DESC)
- **Purpose:** Fetch delivery partner's orders

### 5. wallet_transactions_v1 - User Wallet History
- **Fields:** userId (ASC) + createdAt (DESC)
- **Purpose:** Show user's transaction history

### 6. menu_items_v1 - Menu by Category
- **Fields:** outletId (ASC) + categoryId (ASC)
- **Purpose:** List items by category for an outlet

### 7. menu_items_v1 - Available Items
- **Fields:** outletId (ASC) + isAvailable (ASC)
- **Purpose:** Filter available items

### 8. reviews_v1 - Outlet Reviews
- **Fields:** outletId (ASC) + createdAt (DESC)
- **Purpose:** Show outlet reviews sorted by date

### 9. delivery_earnings_v1 - Delivery Earnings
- **Fields:** deliveryId (ASC) + date (DESC)
- **Purpose:** Track delivery partner earnings

### 10. support_tickets_v1 - User Support Tickets
- **Fields:** userId (ASC) + createdAt (DESC)
- **Purpose:** Show user's support tickets

---

## 🎯 Manual Creation (Firebase Console)

If you prefer to create indexes manually:

1. Go to: https://console.firebase.google.com/project/rekhas-kitchen/firestore/indexes

2. Click "Add Index"

3. For each index:
   - Select the collection
   - Add fields with specified order (ASC/DESC)
   - Click "Create"

4. Wait for indexes to build (may take a few minutes)

---

## ⚠️ Important Notes

### Index Building Time
- Empty database: Instant
- With data: Few minutes to hours (depending on data size)
- You'll get an email when indexes are ready

### Index Status
Check index status at:
https://console.firebase.google.com/project/rekhas-kitchen/firestore/indexes

### Automatic Index Creation
When you run a query that needs an index, Firebase will show an error with a link to create it automatically.

---

## 🔐 Security Rules Deployment

### Firestore Rules
```bash
firebase deploy --only firestore:rules
```

### Storage Rules
```bash
firebase deploy --only storage:rules
```

### Realtime Database Rules
```bash
firebase deploy --only database:rules
```

### All Rules
```bash
firebase deploy --only firestore:rules,storage:rules,database:rules
```

---

## 🧪 Testing

### Test Rules in Firebase Console
1. Go to Rules tab
2. Click "Rules Playground"
3. Test different scenarios

### Test with Firebase Emulator
```bash
firebase emulators:start
```

---

## 📞 Support

- Firebase CLI Docs: https://firebase.google.com/docs/cli
- Firestore Indexes: https://firebase.google.com/docs/firestore/query-data/indexing
- Security Rules: https://firebase.google.com/docs/rules

---

**Last Updated:** November 27, 2024
