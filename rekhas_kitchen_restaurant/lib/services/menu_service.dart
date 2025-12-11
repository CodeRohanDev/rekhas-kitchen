import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:rekhas_kitchen_restaurant/config/app_config.dart';
import 'package:rekhas_kitchen_restaurant/models/menu_model.dart';

class MenuService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;

  // Get categories for an outlet
  Future<List<MenuCategory>> getCategories(String outletId) async {
    try {
      final snapshot = await _firestore
          .collection(AppConfig.menuCategoriesCollection)
          .where('outletId', isEqualTo: outletId)
          .orderBy('sortOrder')
          .get();

      return snapshot.docs
          .map((doc) => MenuCategory.fromMap(doc.data(), doc.id))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  // Get all menu items for an outlet
  Future<List<MenuItem>> getMenuItems(String outletId) async {
    try {
      final snapshot = await _firestore
          .collection(AppConfig.menuItemsCollection)
          .where('outletId', isEqualTo: outletId)
          .get();

      return snapshot.docs
          .map((doc) => MenuItem.fromMap(doc.data(), doc.id))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  // Stream menu items (for real-time updates)
  Stream<List<MenuItem>> streamMenuItems(String outletId) {
    return _firestore
        .collection(AppConfig.menuItemsCollection)
        .where('outletId', isEqualTo: outletId)
        .snapshots()
        .map((snapshot) => snapshot.docs
            .map((doc) => MenuItem.fromMap(doc.data(), doc.id))
            .toList());
  }

  // Update item availability
  Future<void> updateItemAvailability(String itemId, bool isAvailable) async {
    try {
      await _firestore
          .collection(AppConfig.menuItemsCollection)
          .doc(itemId)
          .update({'isAvailable': isAvailable});
    } catch (e) {
      rethrow;
    }
  }

  // Update inventory count
  Future<void> updateInventoryCount(String itemId, int? count) async {
    try {
      await _firestore
          .collection(AppConfig.menuItemsCollection)
          .doc(itemId)
          .update({'inventoryCount': count});
    } catch (e) {
      rethrow;
    }
  }

  // Get item stats
  Future<Map<String, dynamic>> getItemStats(String outletId) async {
    try {
      final items = await getMenuItems(outletId);
      
      int totalItems = items.length;
      int availableItems = items.where((i) => i.isAvailable).length;
      int unavailableItems = totalItems - availableItems;
      int vegItems = items.where((i) => i.veg).length;
      int nonVegItems = totalItems - vegItems;

      // Top ordered items
      final sortedByOrders = List<MenuItem>.from(items)
        ..sort((a, b) => b.stats.orderedCount.compareTo(a.stats.orderedCount));
      final topItems = sortedByOrders.take(5).toList();

      return {
        'totalItems': totalItems,
        'availableItems': availableItems,
        'unavailableItems': unavailableItems,
        'vegItems': vegItems,
        'nonVegItems': nonVegItems,
        'topItems': topItems,
      };
    } catch (e) {
      return {
        'totalItems': 0,
        'availableItems': 0,
        'unavailableItems': 0,
        'vegItems': 0,
        'nonVegItems': 0,
        'topItems': [],
      };
    }
  }
}
