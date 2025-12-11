🍽️ Rekha’s Kitchen – Food Delivery Ecosystem

A complete multi-outlet food ordering and delivery platform built using Flutter and Firebase, designed similar to Zomato/Swiggy but dedicated to a single restaurant brand with multiple outlets.

## 🚀 Project Overview

Rekha’s Kitchen is a full-fledged food delivery ecosystem consisting of:

Customer App – users can browse menu, order food, track delivery live.

Restaurant Staff App – chefs, managers, packers manage KOT, orders, inventory.

Delivery Partner App – delivery agents accept orders, navigate, update live tracking.

Admin Dashboard – owners manage outlets, menu, orders, payouts, staff, promotions.

The platform is designed to be scalable, flexible, and version-controlled, supporting future updates without breaking existing app versions.

## 🏗️ Technology Stack

Frontend: Flutter (Android, iOS, Web)

Backend: Firebase (Firestore, Realtime DB, Cloud Storage, Cloud Functions)

Realtime Tracking: Firebase Realtime Database

Payments: Razorpay / Paytm / Cashfree

Maps: Google Maps API

Notifications: Firebase Cloud Messaging

Authentication: Firebase Auth (OTP-based)

## 🎯 Core Features
### 👤 Customer App

User registration with OTP

Multi-outlet menu browsing

Live cart with persistent storage

Apply coupons & offers

Secure payment integrations

Order tracking with live delivery map

Wallet system

Loyalty program (₹500 every 10 orders)

Referral program (₹500 after 5 successful referrals)

Order history & reorders

Reviews & ratings

Customer support & ticket system

### 🧑‍🍳 Restaurant Staff App

View & manage incoming orders

KOT (Kitchen Order Ticket) workflow

Update order status

Manage item availability

Inventory management

Staff performance tracking

### 🚚 Delivery Partner App

Online/offline availability

Order assignment system

Live route navigation

Order pickup & delivery workflow

Delivery earnings tracking

Weekly payout logs

Delivery event logs (picked, arrived, delivered)

### 🛠️ Admin Dashboard

Full control over all outlets

Menu/category management

Delivery partner management

Staff assignment & roles

Order analytics & insights

Promo banners & coupon management

Refund processing

Restaurant payout ledger

Fraud detection & abuse monitoring

App-wide configuration (maintenance mode, force update)

## 🔥 Backend Features
### 📁 Version-Controlled Database

Each module follows structured versioning:

users_customer_v1
menu_items_v1
orders_v1
wallet_transactions_v1


This ensures future updates (v2, v3…) can be added without migration issues.

### 🧱 Firebase Database Structure

Firestore → Orders, users, menu, payments, loyalty, referrals

Realtime DB → Live GPS tracking (updated every 2 seconds)

Cloud Storage → Item images, outlet banners, review media

Cloud Functions →

Auto-assign delivery agents

Loyalty rewards automation

Referral rewards

Refund automation

Payout calculations

Push notifications

Fraud checks

Search indexing

## 📦 Wallet & Reward Systems
### 💰 Wallet System

Add money via rewards & refunds

Spend during checkout

Ledger maintained in wallet_transactions_v1

### ⭐ Loyalty Program

After every 10 completed orders → ₹500 credited to wallet

Tracked by Cloud Functions

### 🤝 Referral Program

User gets ₹500 reward after 5 successful referrals

A referral becomes successful once referee completes 1 order

## 📍 Live Delivery Tracking

Delivery partner’s location updates to:

delivery_locations/{deliveryId}
  lat
  lng
  orderId


Customer sees real-time movement on map.

## 💡 Business Capabilities

Multi-branch restaurant management

Outlet-specific menu, pricing, offers

Delivery zone & fee configuration

Payment settlement & weekly payouts

Customer engagement & retention tools

Marketing tools (coupons, banners)

End-to-end analytics & reporting

## 🧾 Future-Ready Design

The system supports future upgrades such as:

Subscription-based meal plans

Dine-in QR ordering

AI recommendation engine

POS integration

Multi-restaurant marketplace mode

## 📘 Summary

Rekha's Kitchen is a highly scalable, production-ready, modern food delivery ecosystem that includes:

4 separate applications

Complete backend automation

Wallet + loyalty + referral systems

Advanced delivery & kitchen workflows

It is designed by following the architecture used in top-tier food delivery apps, ensuring speed, reliability, and long-term flexibility.