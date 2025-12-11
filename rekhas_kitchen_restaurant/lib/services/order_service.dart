import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:rekhas_kitchen_restaurant/config/app_config.dart';
import 'package:rekhas_kitchen_restaurant/models/order_model.dart';

class OrderService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;

  // Stream incoming orders for an outlet
  Stream<List<OrderModel>> streamIncomingOrders(String outletId) {
    return _firestore
        .collection(AppConfig.ordersCollection)
        .where('outletId', isEqualTo: outletId)
        .where('status', whereIn: ['pending', 'confirmed', 'preparing', 'ready'])
        .orderBy('status')
        .orderBy('createdAt', descending: false)
        .snapshots()
        .map((snapshot) => snapshot.docs
            .map((doc) => OrderModel.fromMap(doc.data(), doc.id))
            .toList());
  }

  // Stream orders by status
  Stream<List<OrderModel>> streamOrdersByStatus(String outletId, String status) {
    return _firestore
        .collection(AppConfig.ordersCollection)
        .where('outletId', isEqualTo: outletId)
        .where('status', isEqualTo: status)
        .orderBy('createdAt', descending: false)
        .snapshots()
        .map((snapshot) => snapshot.docs
            .map((doc) => OrderModel.fromMap(doc.data(), doc.id))
            .toList());
  }

  // Get order by ID
  Future<OrderModel?> getOrderById(String orderId) async {
    try {
      final doc = await _firestore
          .collection(AppConfig.ordersCollection)
          .doc(orderId)
          .get();

      if (doc.exists) {
        return OrderModel.fromMap(doc.data()!, doc.id);
      }
      return null;
    } catch (e) {
      rethrow;
    }
  }

  // Update order status
  Future<void> updateOrderStatus({
    required String orderId,
    required String newStatus,
    String? staffId,
  }) async {
    try {
      final updateData = <String, dynamic>{
        'status': newStatus,
        'updatedAt': DateTime.now().toIso8601String(),
      };

      if (staffId != null) {
        updateData['staffId'] = staffId;
      }

      // Set expected delivery time when confirmed
      if (newStatus == 'confirmed') {
        final order = await getOrderById(orderId);
        if (order != null) {
          final prepTime = order.preparationTime ?? 20;
          updateData['expectedDeliveryTime'] = DateTime.now()
              .add(Duration(minutes: prepTime + 15))
              .toIso8601String();
        }
      }

      await _firestore
          .collection(AppConfig.ordersCollection)
          .doc(orderId)
          .update(updateData);

      // Add to timeline
      await _addToTimeline(orderId, newStatus);
    } catch (e) {
      rethrow;
    }
  }

  // Add status change to timeline
  Future<void> _addToTimeline(String orderId, String status) async {
    try {
      final messages = {
        'pending': 'Order placed',
        'confirmed': 'Order confirmed by restaurant',
        'preparing': 'Your food is being prepared',
        'ready': 'Order is ready for pickup',
        'picked_up': 'Order picked up by delivery partner',
        'delivered': 'Order delivered successfully',
        'cancelled': 'Order cancelled',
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
      // Ignore timeline errors
    }
  }

  // Get today's orders for an outlet
  Future<List<OrderModel>> getTodayOrders(String outletId) async {
    try {
      final today = DateTime.now();
      final startOfDay = DateTime(today.year, today.month, today.day);
      final endOfDay = startOfDay.add(const Duration(days: 1));

      final snapshot = await _firestore
          .collection(AppConfig.ordersCollection)
          .where('outletId', isEqualTo: outletId)
          .where('createdAt', isGreaterThanOrEqualTo: startOfDay.toIso8601String())
          .where('createdAt', isLessThan: endOfDay.toIso8601String())
          .orderBy('createdAt', descending: true)
          .get();

      return snapshot.docs
          .map((doc) => OrderModel.fromMap(doc.data(), doc.id))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  // Get order history
  Future<List<OrderModel>> getOrderHistory(String outletId, {int limit = 50}) async {
    try {
      final snapshot = await _firestore
          .collection(AppConfig.ordersCollection)
          .where('outletId', isEqualTo: outletId)
          .orderBy('createdAt', descending: true)
          .limit(limit)
          .get();

      return snapshot.docs
          .map((doc) => OrderModel.fromMap(doc.data(), doc.id))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  // Get daily sales summary
  Future<Map<String, dynamic>> getDailySummary(String outletId) async {
    try {
      final orders = await getTodayOrders(outletId);
      
      int totalOrders = orders.length;
      int completedOrders = orders.where((o) => o.status == 'delivered').length;
      int cancelledOrders = orders.where((o) => o.status == 'cancelled').length;
      int pendingOrders = orders.where((o) => 
          o.status != 'delivered' && o.status != 'cancelled').length;
      
      double totalRevenue = orders
          .where((o) => o.status == 'delivered')
          .fold(0.0, (sum, o) => sum + o.breakdown.total);

      return {
        'totalOrders': totalOrders,
        'completedOrders': completedOrders,
        'cancelledOrders': cancelledOrders,
        'pendingOrders': pendingOrders,
        'totalRevenue': totalRevenue,
      };
    } catch (e) {
      return {
        'totalOrders': 0,
        'completedOrders': 0,
        'cancelledOrders': 0,
        'pendingOrders': 0,
        'totalRevenue': 0.0,
      };
    }
  }
}
