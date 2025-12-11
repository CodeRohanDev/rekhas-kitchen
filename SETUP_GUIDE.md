# 🛠️ Setup Guide - Rekha's Kitchen

## ✅ Phase 0 Progress

### Completed Tasks
- [x] Flutter projects initialized (3 apps)
- [x] Firebase SDK integration configured
- [x] Google Maps API added to Android manifest
- [x] Folder structure created
- [x] Common utilities & constants added
- [x] Models created (UserModel)
- [x] Services created (AuthService, FirestoreService)
- [x] Firebase config added
- [x] App config & constants defined

### Next Steps
1. Run `flutter pub get` in all 3 apps
2. Test Firebase connection
3. Set up Google Maps API restrictions
4. Create asset folders
5. Start Phase 1 development

---

## 📱 Apps Structure

### 1. Customer App (`rekhas_kitchen_customer`)
```
lib/
├── config/
│   ├── app_config.dart          ✅ App-wide configuration
│   └── firebase_config.dart     ✅ Firebase initialization
├── models/
│   └── user_model.dart          ✅ User data model
├── services/
│   ├── auth_service.dart        ✅ Authentication logic
│   └── firestore_service.dart   ✅ Database operations
├── utils/
│   ├── constants.dart           ✅ Colors, text styles, spacing
│   └── helpers.dart             ✅ Utility functions
├── screens/                     🔄 To be created in Phase 1
├── widgets/                     🔄 To be created in Phase 1
└── main.dart                    ✅ App entry point
```

### 2. Restaurant Staff App (`rekhas_kitchen_restaurant`)
- Same structure as customer app
- Role-based access control
- Order management features

### 3. Delivery Partner App (`rekhas_kitchen_delivery_boy`)
- Same structure as customer app
- Live GPS tracking
- Route navigation

---

## 🔧 Installation Commands

### For Customer App
```bash
cd rekhas_kitchen_customer
flutter pub get
flutter run
```

### For Restaurant App
```bash
cd rekhas_kitchen_restaurant
flutter pub get
flutter run
```

### For Delivery App
```bash
cd rekhas_kitchen_delivery_boy
flutter pub get
flutter run
```

---

## 🔐 Google Maps API Restrictions (IMPORTANT!)

Your API key is currently unrestricted. Follow these steps:

### 1. Go to Google Cloud Console
https://console.cloud.google.com/apis/credentials

### 2. Click on your API key: `AIzaSyDao7MoiTCUA_q6DKvCBIA8TLuGKDnCBBk`

### 3. Add Application Restrictions
**Android apps:**
- Package name: `com.rekhaskitchen.customer`
- SHA-1: Get from your keystore (run command below)

```bash
cd rekhas_kitchen_customer/android
./gradlew signingReport
```

Copy the SHA-1 fingerprint and add it to Google Cloud Console.

### 4. Add API Restrictions
Enable only these APIs:
- Maps SDK for Android
- Directions API
- Distance Matrix API
- Geocoding API
- Places API

### 5. Repeat for all 3 apps
- `com.rekhaskitchen.customer`
- `com.rekhaskitchen.restaurant`
- `com.rekhaskitchen.delivery`

---

## 🔥 Firebase Setup Checklist

### Firestore Database
- [x] Database created
- [ ] Security rules configured
- [ ] Composite indexes created

### Authentication
- [ ] Phone authentication enabled
- [ ] Email/password enabled (for staff/admin)

### Storage
- [ ] Storage bucket configured
- [ ] Security rules set

### Cloud Messaging
- [x] FCM configured
- [ ] Server key saved

---

## 📦 Dependencies Added

### All Apps
- `firebase_core` - Firebase initialization
- `firebase_auth` - Authentication
- `cloud_firestore` - Database
- `firebase_messaging` - Push notifications
- `provider` - State management
- `shared_preferences` - Local storage
- `http` - API calls
- `intl` - Date/currency formatting
- `cached_network_image` - Image caching
- `shimmer` - Loading animations
- `permission_handler` - Permissions
- `connectivity_plus` - Network status

### Customer & Delivery Apps
- `google_maps_flutter` - Maps
- `geolocator` - Location services
- `geocoding` - Address conversion

### Customer App Only
- `firebase_analytics` - Analytics
- `dio` - Advanced HTTP client
- `flutter_svg` - SVG support
- `image_picker` - Image selection
- `razorpay_flutter` - Payment gateway

### Delivery App Only
- `firebase_database` - Realtime DB for live tracking
- `location` - Background location
- `url_launcher` - Navigation apps

---

## 🎨 Assets Folder Structure

Create these folders in each app:

```
assets/
├── images/
│   ├── logo.png
│   ├── splash.png
│   ├── empty_cart.png
│   ├── no_orders.png
│   └── placeholder.png
├── icons/
│   ├── veg.png
│   ├── non_veg.png
│   └── delivery.png
└── logo/
    ├── app_logo.png
    └── app_logo_white.png
```

---

## 🧪 Testing Firebase Connection

After running `flutter pub get`, test Firebase:

```dart
// This is already in main.dart
void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await FirebaseConfig.initialize();
  print('✅ Firebase initialized successfully!');
  runApp(const MyApp());
}
```

Run the app and check console for the success message.

---

## 🚨 Common Issues & Solutions

### Issue 1: Multidex Error (Android)
**Solution:** Add to `android/app/build.gradle`:
```gradle
defaultConfig {
    multiDexEnabled true
}
```

### Issue 2: Google Maps not showing
**Solution:** 
1. Check API key in AndroidManifest.xml
2. Enable billing in Google Cloud Console
3. Wait 5-10 minutes for API activation

### Issue 3: Firebase Auth not working
**Solution:**
1. Check `google-services.json` is in `android/app/`
2. Verify package name matches Firebase console
3. Add SHA-1 fingerprint to Firebase

### Issue 4: Permission denied errors
**Solution:** Add permissions to AndroidManifest.xml (already done)

---

## 📝 Next Development Tasks (Phase 1)

### Week 1: Authentication & Home
1. Create login screen with OTP
2. Create home screen
3. Implement outlet listing
4. Add menu browsing

### Week 2: Cart & Checkout
1. Build cart system
2. Add address management
3. Create checkout flow
4. Implement order placement

---

## 🔗 Useful Links

- [Firebase Console](https://console.firebase.google.com/project/rekhas-kitchen)
- [Google Cloud Console](https://console.cloud.google.com/)
- [Flutter Documentation](https://docs.flutter.dev/)
- [Firebase Flutter Setup](https://firebase.google.com/docs/flutter/setup)

---

**Last Updated:** November 27, 2024  
**Status:** Phase 0 - 100% Complete ✅

**Note:** Gradle signing report has a network issue, but this doesn't block development. SHA-1 fingerprint has been retrieved using keytool. See `GOOGLE_MAPS_SETUP.md` for details.
