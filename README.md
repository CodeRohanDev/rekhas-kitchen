# 🍽️ Rekha's Kitchen - Food Delivery Platform

A complete multi-outlet food ordering and delivery ecosystem built with Flutter and Firebase.

## 📱 Applications

1. **Customer App** - Browse menu, order food, track delivery
2. **Restaurant Staff App** - Manage orders, update status, inventory
3. **Delivery Partner App** - Accept orders, live tracking, earnings
4. **Admin Dashboard** - Manage everything (coming soon)

## 🚀 Quick Start

### Prerequisites
- Flutter SDK 3.38.1+
- Android Studio / VS Code
- Firebase account
- Google Cloud account (for Maps API)

### Run Customer App
```bash
cd rekhas_kitchen_customer
flutter pub get
flutter run
```

### Run Restaurant App
```bash
cd rekhas_kitchen_restaurant
flutter pub get
flutter run
```

### Run Delivery App
```bash
cd rekhas_kitchen_delivery_boy
flutter pub get
flutter run
```

## 📚 Documentation

- **[Development Roadmap](Development_Roadmap.md)** - 8-week development plan
- **[Setup Guide](SETUP_GUIDE.md)** - Detailed setup instructions
- **[Database Schema](Database_Schema.md)** - Complete database structure
- **[Phase 0 Complete](PHASE_0_COMPLETE.md)** - Foundation setup summary
- **[Quick Start](QUICK_START.md)** - Quick reference guide
- **[Google Maps Setup](GOOGLE_MAPS_SETUP.md)** - API key configuration

## 🎯 Project Status

**Current Phase:** Phase 0 Complete ✅  
**Overall Progress:** 12%  
**Next Phase:** Phase 1 - Customer App Core Features (Dec 2-15)

### Phase 0 Achievements
- ✅ 3 Flutter apps initialized
- ✅ Firebase integration complete
- ✅ Google Maps API configured
- ✅ Clean architecture established
- ✅ Models & services created
- ✅ All dependencies installed
- ✅ Documentation complete

## 🔑 Key Features

### Customer App
- Phone OTP authentication
- Multi-outlet menu browsing
- Cart with customizations
- Google Maps address selection
- Multiple payment methods (COD, Wallet, Razorpay)
- Live order tracking
- Wallet system
- Loyalty rewards (₹500 every 10 orders)
- Referral program (₹500 after 5 referrals)

### Restaurant Staff App
- Order management dashboard
- KOT (Kitchen Order Ticket) system
- Status updates
- Menu availability control
- Inventory management

### Delivery Partner App
- Order assignment
- Live GPS tracking
- Route navigation
- Earnings tracker
- Delivery history

## 🛠️ Tech Stack

- **Frontend:** Flutter 3.38.1
- **Backend:** Firebase (Firestore, Auth, Storage, Functions)
- **Real-time:** Firebase Realtime Database
- **Maps:** Google Maps API
- **Payments:** Razorpay (future)
- **State Management:** Provider
- **Notifications:** Firebase Cloud Messaging

## 📦 Project Structure

```
RekhasKitchen/
├── rekhas_kitchen_customer/       # Customer mobile app
├── rekhas_kitchen_restaurant/     # Staff mobile app
├── rekhas_kitchen_delivery_boy/   # Delivery partner app
├── rekhas-kitchen-super-admin/    # Admin web dashboard
├── Database_Schema.md             # Database design
├── Development_Roadmap.md         # Development plan
└── [Other documentation files]
```

## 🔐 Credentials

All credentials are stored in `Creds.md` (not in version control for production).

**Firebase Project:** rekhas-kitchen  
**Google Maps API Key:** Configured  
**SHA-1 Fingerprint:** Retrieved and documented

## 🧪 Testing

```bash
# Run tests
flutter test

# Check for issues
flutter doctor

# Analyze code
flutter analyze
```

## 📈 Development Timeline

- **Phase 0:** Setup & Foundation ✅ (Nov 27)
- **Phase 1:** Customer App Core (Dec 2-15)
- **Phase 2:** Restaurant Staff App (Dec 16-22)
- **Phase 3:** Delivery Partner App (Dec 23-29)
- **Phase 4:** Admin Dashboard (Dec 30 - Jan 12)
- **Phase 5:** Backend & Cloud Functions (Jan 13-19)
- **Phase 6:** Testing & Bug Fixes (Jan 20-26)
- **Phase 7:** Deployment & Launch (Jan 27 - Feb 2)

**Target Launch:** February 2, 2025

## 🤝 Contributing

This is a private project. For questions or issues, refer to the documentation files.

## 📄 License

Private - All rights reserved

## 📞 Support

For development questions, check:
- [Setup Guide](SETUP_GUIDE.md)
- [Quick Start](QUICK_START.md)
- Firebase Console: https://console.firebase.google.com/project/rekhas-kitchen
- Google Cloud Console: https://console.cloud.google.com/

---

**Built with ❤️ for Rekha's Kitchen**

**Last Updated:** November 27, 2024
