import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:rekhas_kitchen_customer/models/menu_model.dart';

class MenuService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;
  static const String _categoriesCollection = 'menu_categories_v1';
  static const String _itemsCollection = 'menu_items_v1';

  // Get categories for an outlet
  Future<List<MenuCategory>> getCategories(String outletId) async {
    try {
      final snapshot = await _firestore
          .collection(_categoriesCollection)
          .where('outletId', isEqualTo: outletId)
          .where('isActive', isEqualTo: true)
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
          .collection(_itemsCollection)
          .where('outletId', isEqualTo: outletId)
          .get();

      return snapshot.docs
          .map((doc) => MenuItem.fromMap(doc.data(), doc.id))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  // Get menu items by category
  Future<List<MenuItem>> getItemsByCategory({
    required String outletId,
    required String categoryId,
  }) async {
    try {
      final snapshot = await _firestore
          .collection(_itemsCollection)
          .where('outletId', isEqualTo: outletId)
          .where('categoryId', isEqualTo: categoryId)
          .get();

      return snapshot.docs
          .map((doc) => MenuItem.fromMap(doc.data(), doc.id))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  // Get available items only
  Future<List<MenuItem>> getAvailableItems(String outletId) async {
    try {
      final snapshot = await _firestore
          .collection(_itemsCollection)
          .where('outletId', isEqualTo: outletId)
          .where('isAvailable', isEqualTo: true)
          .get();

      return snapshot.docs
          .map((doc) => MenuItem.fromMap(doc.data(), doc.id))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  // Search menu items
  Future<List<MenuItem>> searchItems({
    required String outletId,
    required String query,
  }) async {
    try {
      final allItems = await getMenuItems(outletId);
      final lowerQuery = query.toLowerCase();

      return allItems.where((item) {
        return item.name.toLowerCase().contains(lowerQuery) ||
            item.description.toLowerCase().contains(lowerQuery) ||
            item.tags.any((tag) => tag.toLowerCase().contains(lowerQuery));
      }).toList();
    } catch (e) {
      rethrow;
    }
  }

  // Filter items by veg/non-veg
  Future<List<MenuItem>> filterItemsByType({
    required String outletId,
    required bool vegOnly,
  }) async {
    try {
      final allItems = await getMenuItems(outletId);
      
      if (vegOnly) {
        return allItems.where((item) => item.veg).toList();
      }
      
      return allItems;
    } catch (e) {
      rethrow;
    }
  }

  // Get single item
  Future<MenuItem?> getItemById(String itemId) async {
    try {
      final doc = await _firestore.collection(_itemsCollection).doc(itemId).get();
      
      if (doc.exists) {
        return MenuItem.fromMap(doc.data()!, doc.id);
      }
      return null;
    } catch (e) {
      rethrow;
    }
  }

  // Stream menu items (for real-time updates)
  Stream<List<MenuItem>> streamMenuItems(String outletId) {
    return _firestore
        .collection(_itemsCollection)
        .where('outletId', isEqualTo: outletId)
        .snapshots()
        .map((snapshot) => snapshot.docs
            .map((doc) => MenuItem.fromMap(doc.data(), doc.id))
            .toList());
  }
}
