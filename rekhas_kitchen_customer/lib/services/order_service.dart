import 'dart:math';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:rekhas_kitchen_customer/models/order_model.dart';
import 'package:rekhas_kitchen_customer/models/cart_model.dart';

class OrderService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;
  final FirebaseAuth _auth = FirebaseAuth.instance;
  static const String _collection = 'orders_v1';

  String? get _userId => _auth.currentUser?.uid;

  // Generate 4-digit OTP
  String _generateOTP() {
    return (1000 + Random().nextInt(9000)).toString();
  }

  // Create new order
  Future<String> createOrder({
    required Cart cart,
    required DeliveryAddress deliveryAddress,
    required String paymentMethod,
    double deliveryFee = 30.0,
    double discount = 0.0,
    double walletUsed = 0.0,
    String? couponCode,
  }) async {
    if (_userId == null) throw Exception('User not logged in');
    if (cart.isEmpty) throw Exception('Cart is empty');

    try {
      final subtotal = cart.subtotal;
      final gst = subtotal * 0.05; // 5% GST
      final total = subtotal + deliveryFee + gst - discount - walletUsed;

      final order = OrderModel(
        orderId: '', // Will be set by Firestore
        userId: _userId!,
        outletId: cart.outletId,
        outletName: cart.outletName,
        payment: OrderPayment(
          method: paymentMethod,
          status: paymentMethod == 'cod' ? 'pending' : 'pending',
        ),
        status: 'pending',
        createdAt: DateTime.now(),
        deliveryOTP: _generateOTP(),
        preparationTime: _calculatePrepTime(cart),
        breakdown: OrderBreakdown(
          subtotal: subtotal,
          deliveryFee: deliveryFee,
          gst: gst,
          discount: discount,
          walletUsed: walletUsed,
          total: total,
        ),
        deliveryAddress: deliveryAddress,
        items: cart.items.map((item) => OrderItem(
          itemId: item.menuItem.itemId,
          name: item.menuItem.name,
          qty: item.quantity,
          price: item.menuItem.price,
          customizations: item.customizations.map((c) => c.toMap()).toList(),
        )).toList(),
      );

      final docRef = await _firestore.collection(_collection).add(order.toMap());
      
      // Update user's last order timestamp
      await _firestore
          .collection('users_customer_v1')
          .doc(_userId)
          .update({'lastOrderAt': DateTime.now().toIso8601String()});

      return docRef.id;
    } catch (e) {
      rethrow;
    }
  }

  // Calculate preparation time based on items
  int _calculatePrepTime(Cart cart) {
    int maxPrepTime = 15;
    for (var item in cart.items) {
      if (item.menuItem.preparationTimeMinutes > maxPrepTime) {
        maxPrepTime = item.menuItem.preparationTimeMinutes;
      }
    }
    // Add extra time for multiple items
    return maxPrepTime + (cart.totalItems > 3 ? 10 : 5);
  }

  // Get order by ID
  Future<OrderModel?> getOrderById(String orderId) async {
    try {
      final doc = await _firestore.collection(_collection).doc(orderId).get();
      
      if (doc.exists) {
        return OrderModel.fromMap(doc.data()!, doc.id);
      }
      return null;
    } catch (e) {
      rethrow;
    }
  }

  // Get user's orders
  Future<List<OrderModel>> getUserOrders() async {
    if (_userId == null) return [];

    try {
      final snapshot = await _firestore
          .collection(_collection)
          .where('userId', isEqualTo: _userId)
          .orderBy('createdAt', descending: true)
          .get();

      return snapshot.docs
          .map((doc) => OrderModel.fromMap(doc.data(), doc.id))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  // Get active orders (not delivered or cancelled)
  Future<List<OrderModel>> getActiveOrders() async {
    if (_userId == null) return [];

    try {
      final snapshot = await _firestore
          .collection(_collection)
          .where('userId', isEqualTo: _userId)
          .where('status', whereNotIn: ['delivered', 'cancelled'])
          .orderBy('status')
          .orderBy('createdAt', descending: true)
          .get();

      return snapshot.docs
          .map((doc) => OrderModel.fromMap(doc.data(), doc.id))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  // Stream order updates
  Stream<OrderModel?> streamOrder(String orderId) {
    return _firestore
        .collection(_collection)
        .doc(orderId)
        .snapshots()
        .map((doc) {
      if (doc.exists) {
        return OrderModel.fromMap(doc.data()!, doc.id);
      }
      return null;
    });
  }

  // Cancel order
  Future<void> cancelOrder(String orderId, String reason) async {
    try {
      await _firestore.collection(_collection).doc(orderId).update({
        'status': 'cancelled',
        'cancellationReason': reason,
        'updatedAt': DateTime.now().toIso8601String(),
      });
    } catch (e) {
      rethrow;
    }
  }
}
