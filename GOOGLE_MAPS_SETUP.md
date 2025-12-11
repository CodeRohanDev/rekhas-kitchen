# 🗺️ Google Maps API Setup & Restrictions

## ✅ SHA-1 Fingerprint Retrieved

**Debug Keystore SHA-1:**
```
01:6F:8E:F8:16:C5:6C:4A:A5:40:AB:F2:B3:87:6C:E4:CD:10:62:BB
```

**SHA-256 (for reference):**
```
4D:64:A9:EE:C6:B1:88:56:01:65:CF:52:FB:24:67:0D:10:DD:1F:3F:94:66:77:6F:ED:7F:9A:36:2D:FE:C2:4D
```

---

## 🔐 Step-by-Step: Add API Restrictions

### Step 1: Go to Google Cloud Console
https://console.cloud.google.com/apis/credentials

### Step 2: Select Your Project
Make sure "rekhas-kitchen" project is selected

### Step 3: Click on Your API Key
**API Key:** `AIzaSyDao7MoiTCUA_q6DKvCBIA8TLuGKDnCBBk`

### Step 4: Add Application Restrictions

**Choose:** Android apps

**Add 3 entries:**

#### Entry 1: Customer App
- Package name: `com.hostspica.rekhaskitchen`
- SHA-1: `01:6F:8E:F8:16:C5:6C:4A:A5:40:AB:F2:B3:87:6C:E4:CD:10:62:BB`

#### Entry 2: Restaurant App
- Package name: `com.hostspica.rekhasrestaurant`
- SHA-1: `01:6F:8E:F8:16:C5:6C:4A:A5:40:AB:F2:B3:87:6C:E4:CD:10:62:BB`

#### Entry 3: Delivery App
- Package name: `com.hostspica.rekhasdelivery`
- SHA-1: `01:6F:8E:F8:16:C5:6C:4A:A5:40:AB:F2:B3:87:6C:E4:CD:10:62:BB`

### Step 5: Add API Restrictions

**Enable only these APIs:**
- [x] Maps SDK for Android
- [x] Directions API
- [x] Distance Matrix API
- [x] Geocoding API
- [x] Places API
- [x] Geolocation API

### Step 6: Save Changes

Click "Save" at the bottom of the page.

---

## 📱 Package Names

If you need to verify or change package names, check these files:

**Customer App:**
`rekhas_kitchen_customer/android/app/build.gradle.kts`
```kotlin
namespace = "com.hostspica.rekhaskitchen"
```

**Restaurant App:**
`rekhas_kitchen_restaurant/android/app/build.gradle.kts`
```kotlin
namespace = "com.hostspica.rekhasrestaurant"
```

**Delivery App:**
`rekhas_kitchen_delivery_boy/android/app/build.gradle.kts`
```kotlin
namespace = "com.hostspica.rekhasdelivery"
```

---

## 🔥 Firebase Console Setup

Also add the SHA-1 to Firebase Console for each app:

### Go to Firebase Console
https://console.firebase.google.com/project/rekhas-kitchen

### For Each App:
1. Click on the app (Android icon)
2. Click the gear icon → Project settings
3. Scroll to "Your apps"
4. Click on the app
5. Add SHA-1 fingerprint: `01:6F:8E:F8:16:C5:6C:4A:A5:40:AB:F2:B3:87:6C:E4:CD:10:62:BB`
6. Download new `google-services.json` (if prompted)

---

## ⚠️ Gradle Build Issue

**Current Issue:** Gradle is having network/dependency resolution problems.

**Temporary Workaround:** Skip the SHA-1 setup for now and proceed with development. The apps will work fine in debug mode without restrictions.

**Solutions to Try:**

### Solution 1: Clear Gradle Cache
```bash
cd rekhas_kitchen_customer
flutter clean
cd android
./gradlew clean --refresh-dependencies
```

### Solution 2: Check Internet Connection
- Disable VPN if using one
- Check firewall settings
- Try different network

### Solution 3: Use Flutter Doctor
```bash
flutter doctor -v
```

### Solution 4: Update Gradle (if needed)
The project is using Gradle 8.14 which is the latest. Should be fine.

---

## 🚀 For Now: Continue Development

**Good News:** The Gradle issue won't block Phase 1 development!

You can:
1. Run apps using `flutter run` (bypasses Gradle signing report)
2. Test on emulator or device
3. Build features without restrictions
4. Add restrictions later when needed for production

**To run the app:**
```bash
cd rekhas_kitchen_customer
flutter run
```

This will work fine even with the Gradle issue!

---

## 📝 Production Release (Future)

When ready for production release, you'll need:

1. **Release Keystore:**
```bash
keytool -genkey -v -keystore release-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias release
```

2. **Get Release SHA-1:**
```bash
keytool -list -v -keystore release-keystore.jks -alias release
```

3. **Add Release SHA-1 to:**
   - Google Cloud Console (API restrictions)
   - Firebase Console (all 3 apps)

4. **Update build.gradle with signing config**

---

## ✅ Summary

**Debug SHA-1:** `01:6F:8E:F8:16:C5:6C:4A:A5:40:AB:F2:B3:87:6C:E4:CD:10:62:BB`

**API Key:** `AIzaSyDao7MoiTCUA_q6DKvCBIA8TLuGKDnCBBk`

**Action:** Add restrictions in Google Cloud Console when convenient

**For Now:** Continue with Phase 1 development using `flutter run`

---

**Last Updated:** November 27, 2024
