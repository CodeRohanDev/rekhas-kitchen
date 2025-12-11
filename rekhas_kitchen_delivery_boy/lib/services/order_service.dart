import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:rekhas_kitchen_delivery_boy/config/app_config.dart';
import 'package:rekhas_kitchen_delivery_boy/models/order_model.dart';

class OrderService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;

  // Stream assigned order for delivery partner
  Stream<OrderModel?> streamAssignedOrder(String deliveryId) {
    return _firestore
        .collection(AppConfig.ordersCollection)
        .where('deliveryId', isEqualTo: deliveryId)
        .where('status', whereIn: ['ready', 'picked_up'])
        .limit(1)
        .snapshots()
        .map((snapshot) {
      if (snapshot.docs.isEmpty) return null;
      return OrderModel.fromMap(snapshot.docs.first.data(), snapshot.docs.first.id);
    });
  }

  // Stream available orders (ready for pickup)
  Stream<List<OrderModel>> streamAvailableOrders(String outletId) {
    return _firestore
        .collection(AppConfig.ordersCollection)
        .where('outletId', isEqualTo: outletId)
        .where('status', isEqualTo: 'ready')
        .where('deliveryId', isNull: true)
        .orderBy('createdAt')
        .snapshots()
        .map((snapshot) => snapshot.docs
            .map((doc) => OrderModel.fromMap(doc.data(), doc.id))
            .toList());
  }

  // Accept order
  Future<void> acceptOrder(String orderId, String deliveryId) async {
    try {
      await _firestore.collection(AppConfig.ordersCollection).doc(orderId).update({
        'deliveryId': deliveryId,
        'updatedAt': DateTime.now().toIso8601String(),
      });

      // Update delivery partner
      await _firestore.collection(AppConfig.deliveryCollection).doc(deliveryId).update({
        'assignedOrderId': orderId,
        'assignedAt': DateTime.now().toIso8601String(),
      });
    } catch (e) {
      rethrow;
    }
  }

  // Mark as picked up
  Future<void> markAsPickedUp(String orderId) async {
    try {
      await _firestore.collection(AppConfig.ordersCollection).doc(orderId).update({
        'status': 'picked_up',
        'updatedAt': DateTime.now().toIso8601String(),
      });

      // Add to timeline
      await _addToTimeline(orderId, 'picked_up');
    } catch (e) {
      rethrow;
    }
  }

  // Mark as delivered
  Future<void> markAsDelivered(String orderId, String deliveryId) async {
    try {
      await _firestore.collection(AppConfig.ordersCollection).doc(orderId).update({
        'status': 'delivered',
        'actualDeliveryTime': DateTime.now().toIso8601String(),
        'updatedAt': DateTime.now().toIso8601String(),
        'payment': {'method': 'cod', 'status': 'completed'},
      });

      // Clear assignment from delivery partner
      await _firestore.collection(AppConfig.deliveryCollection).doc(deliveryId).update({
        'assignedOrderId': null,
        'assignedAt': null,
        'totalDeliveries': FieldValue.increment(1),
      });

      // Add to timeline
      await _addToTimeline(orderId, 'delivered');
    } catch (e) {
      rethrow;
    }
  }

  // Add to timeline
  Future<void> _addToTimeline(String orderId, String status) async {
    try {
      final messages = {
        'picked_up': 'Order picked up by delivery partner',
        'delivered': 'Order delivered successfully',
      };

      await _firestore
          .collection(AppConfig.ordersCollection)
          .doc(orderId)
          .collection('timeline_v1')
          .add({
        'status': status,
        'message': messages[status] ?? status,
        'time': DateTime.now().toIso8601String(),
        'version': 1,
      });
    } catch (e) {
      // Ignore
    }
  }

  // Get delivery history
  Future<List<OrderModel>> getDeliveryHistory(String deliveryId, {int limit = 50}) async {
    try {
      final snapshot = await _firestore
          .collection(AppConfig.ordersCollection)
          .where('deliveryId', isEqualTo: deliveryId)
          .where('status', isEqualTo: 'delivered')
          .orderBy('actualDeliveryTime', descending: true)
          .limit(limit)
          .get();

      return snapshot.docs
          .map((doc) => OrderModel.fromMap(doc.data(), doc.id))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  // Get today's deliveries
  Future<List<OrderModel>> getTodayDeliveries(String deliveryId) async {
    try {
      final today = DateTime.now();
      final startOfDay = DateTime(today.year, today.month, today.day);

      final snapshot = await _firestore
          .collection(AppConfig.ordersCollection)
          .where('deliveryId', isEqualTo: deliveryId)
          .where('status', isEqualTo: 'delivered')
          .where('actualDeliveryTime', isGreaterThanOrEqualTo: startOfDay.toIso8601String())
          .get();

      return snapshot.docs
          .map((doc) => OrderModel.fromMap(doc.data(), doc.id))
          .toList();
    } catch (e) {
      return [];
    }
  }

  // Get earnings summary
  Future<Map<String, dynamic>> getEarningsSummary(String deliveryId) async {
    try {
      final todayDeliveries = await getTodayDeliveries(deliveryId);
      
      double todayEarnings = todayDeliveries.fold(
        0.0, 
        (sum, order) => sum + order.breakdown.deliveryFee,
      );

      // Get this week's deliveries
      final now = DateTime.now();
      final startOfWeek = now.subtract(Duration(days: now.weekday - 1));
      final startOfWeekDate = DateTime(startOfWeek.year, startOfWeek.month, startOfWeek.day);

      final weekSnapshot = await _firestore
          .collection(AppConfig.ordersCollection)
          .where('deliveryId', isEqualTo: deliveryId)
          .where('status', isEqualTo: 'delivered')
          .where('actualDeliveryTime', isGreaterThanOrEqualTo: startOfWeekDate.toIso8601String())
          .get();

      double weekEarnings = 0.0;
      int weekDeliveries = weekSnapshot.docs.length;
      for (var doc in weekSnapshot.docs) {
        final order = OrderModel.fromMap(doc.data(), doc.id);
        weekEarnings += order.breakdown.deliveryFee;
      }

      return {
        'todayDeliveries': todayDeliveries.length,
        'todayEarnings': todayEarnings,
        'weekDeliveries': weekDeliveries,
        'weekEarnings': weekEarnings,
      };
    } catch (e) {
      return {
        'todayDeliveries': 0,
        'todayEarnings': 0.0,
        'weekDeliveries': 0,
        'weekEarnings': 0.0,
      };
    }
  }
}
