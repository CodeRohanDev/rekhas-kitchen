# 🚀 Quick Start Guide

## ✅ Phase 0 Complete - What's Done

All 3 Flutter apps are set up with:
- Firebase integration ✅
- Google Maps API ✅
- Folder structure ✅
- Models & Services ✅
- Dependencies installed ✅

## 🎯 Next Steps (Phase 1 - Starting Dec 2)

### Day 1-2: Phone OTP Authentication
Build the login screen for customer app.

### Quick Commands

**Run Customer App:**
```bash
cd rekhas_kitchen_customer
flutter run
```

**Run Restaurant App:**
```bash
cd rekhas_kitchen_restaurant
flutter run
```

**Run Delivery App:**
```bash
cd rekhas_kitchen_delivery_boy
flutter run
```

**Clean Build (if issues):**
```bash
flutter clean
flutter pub get
flutter run
```

## ⚠️ Important Actions Required

### 1. Restrict Google Maps API Key
Your API key is currently unrestricted. Go to:
https://console.cloud.google.com/apis/credentials

Click on: `AIzaSyDao7MoiTCUA_q6DKvCBIA8TLuGKDnCBBk`

Add restrictions:
- Android apps with package names
- Enable only required APIs

### 2. Configure Firestore Security Rules
Go to: https://console.firebase.google.com/project/rekhas-kitchen/firestore

Set up security rules to protect user data.

### 3. Create Composite Indexes
In Firestore Console, create indexes for:
- `orders_v1`: userId + createdAt
- `orders_v1`: outletId + status
- `wallet_transactions_v1`: userId + createdAt
- `menu_items_v1`: outletId + categoryId

## 📁 Project Structure

```
RekhasKitchen/
├── rekhas_kitchen_customer/       # Customer app
├── rekhas_kitchen_restaurant/     # Staff app
├── rekhas_kitchen_delivery_boy/   # Delivery app
├── rekhas-kitchen-super-admin/    # Admin dashboard
├── Database_Schema.md             # Complete DB schema
├── Development_Roadmap.md         # 8-week plan
├── SETUP_GUIDE.md                 # Detailed setup
├── PHASE_0_COMPLETE.md            # What we built
├── QUICK_START.md                 # This file
└── Creds.md                       # All credentials
```

## 🔑 Key Files to Know

### Customer App
- `lib/main.dart` - App entry point
- `lib/config/app_config.dart` - App settings
- `lib/services/auth_service.dart` - Authentication
- `lib/models/user_model.dart` - User data structure
- `lib/utils/constants.dart` - Colors, styles

## 🎨 Design System

**Primary Color:** `#E63946` (Red)  
**Font:** System default  
**Spacing:** 4, 8, 16, 24, 32, 48px

## 📱 Test the Apps

1. Connect Android device or start emulator
2. Run: `flutter run`
3. You should see the splash screen with "Rekha's Kitchen" logo

## 🐛 Common Issues

**Issue:** Build fails  
**Fix:** Run `flutter clean && flutter pub get`

**Issue:** Google Maps not showing  
**Fix:** Check API key in AndroidManifest.xml

**Issue:** Firebase error  
**Fix:** Verify google-services.json is in android/app/

## 📚 Documentation

- **Full Roadmap:** `Development_Roadmap.md`
- **Setup Details:** `SETUP_GUIDE.md`
- **Database Schema:** `Database_Schema.md`
- **Phase 0 Summary:** `PHASE_0_COMPLETE.md`

## 🎯 Phase 1 Goals (Dec 2-15)

Build customer app core features:
1. Phone OTP login
2. Home screen with outlets
3. Menu browsing
4. Cart system
5. Address management
6. Checkout & order placement

## 💪 You're Ready!

Everything is set up. Time to start building features!

**Start Date:** December 2, 2024  
**First Task:** Create login screen with phone OTP

---

**Questions?** Check the documentation files or Firebase/Flutter docs.
