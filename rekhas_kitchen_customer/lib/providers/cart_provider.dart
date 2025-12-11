import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'dart:convert';
import 'package:rekhas_kitchen_customer/models/cart_model.dart';
import 'package:rekhas_kitchen_customer/models/menu_model.dart';

class CartProvider extends ChangeNotifier {
  Cart? _cart;
  static const String _cartKey = 'cart_data';

  Cart? get cart => _cart;
  bool get isEmpty => _cart == null || _cart!.isEmpty;
  int get totalItems => _cart?.totalItems ?? 0;
  double get subtotal => _cart?.subtotal ?? 0.0;

  CartProvider() {
    _loadCart();
  }

  // Load cart from SharedPreferences
  Future<void> _loadCart() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final cartJson = prefs.getString(_cartKey);
      // Note: We can't fully restore MenuItem objects from JSON
      // Cart will be cleared on app restart for simplicity
      // In production, you'd store item IDs and fetch from Firestore
      if (cartJson != null) {
        debugPrint('Previous cart data found, but not restored');
      }
    } catch (e) {
      debugPrint('Error loading cart: $e');
    }
  }

  // Save cart to SharedPreferences
  Future<void> _saveCart() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      if (_cart == null || _cart!.isEmpty) {
        await prefs.remove(_cartKey);
      } else {
        // Save basic cart info for persistence
        final cartData = {
          'outletId': _cart!.outletId,
          'outletName': _cart!.outletName,
          'itemCount': _cart!.totalItems,
        };
        await prefs.setString(_cartKey, json.encode(cartData));
      }
    } catch (e) {
      debugPrint('Error saving cart: $e');
    }
  }

  // Add item to cart
  void addItem({
    required MenuItem menuItem,
    required String outletId,
    required String outletName,
    int quantity = 1,
    List<CartCustomization>? customizations,
    String? specialInstructions,
  }) {
    // Check if cart is from different outlet
    if (_cart != null && _cart!.outletId != outletId) {
      // Clear cart if from different outlet
      _cart = null;
    }

    // Initialize cart if empty
    _cart ??= Cart(outletId: outletId, outletName: outletName);

    // Check if item already exists
    final existingIndex = _cart!.items.indexWhere(
      (item) => item.menuItem.itemId == menuItem.itemId,
    );

    List<CartItem> updatedItems = List.from(_cart!.items);

    if (existingIndex >= 0) {
      // Update quantity
      updatedItems[existingIndex] = updatedItems[existingIndex].copyWith(
        quantity: updatedItems[existingIndex].quantity + quantity,
      );
    } else {
      // Add new item
      updatedItems.add(CartItem(
        menuItem: menuItem,
        quantity: quantity,
        customizations: customizations ?? [],
        specialInstructions: specialInstructions,
      ));
    }

    _cart = _cart!.copyWith(items: updatedItems);
    _saveCart();
    notifyListeners();
  }

  // Remove item from cart
  void removeItem(String itemId) {
    if (_cart == null) return;

    final updatedItems = _cart!.items
        .where((item) => item.menuItem.itemId != itemId)
        .toList();

    if (updatedItems.isEmpty) {
      _cart = null;
    } else {
      _cart = _cart!.copyWith(items: updatedItems);
    }

    _saveCart();
    notifyListeners();
  }

  // Update item quantity
  void updateQuantity(String itemId, int quantity) {
    if (_cart == null || quantity < 1) return;

    final updatedItems = _cart!.items.map((item) {
      if (item.menuItem.itemId == itemId) {
        return item.copyWith(quantity: quantity);
      }
      return item;
    }).toList();

    _cart = _cart!.copyWith(items: updatedItems);
    _saveCart();
    notifyListeners();
  }

  // Increment item quantity
  void incrementQuantity(String itemId) {
    if (_cart == null) return;

    final item = _cart!.items.firstWhere(
      (item) => item.menuItem.itemId == itemId,
      orElse: () => throw Exception('Item not found'),
    );

    updateQuantity(itemId, item.quantity + 1);
  }

  // Decrement item quantity
  void decrementQuantity(String itemId) {
    if (_cart == null) return;

    final item = _cart!.items.firstWhere(
      (item) => item.menuItem.itemId == itemId,
      orElse: () => throw Exception('Item not found'),
    );

    if (item.quantity > 1) {
      updateQuantity(itemId, item.quantity - 1);
    } else {
      removeItem(itemId);
    }
  }

  // Clear cart
  void clearCart() {
    _cart = null;
    _saveCart();
    notifyListeners();
  }

  // Check if item is in cart
  bool isInCart(String itemId) {
    if (_cart == null) return false;
    return _cart!.items.any((item) => item.menuItem.itemId == itemId);
  }

  // Get item quantity in cart
  int getItemQuantity(String itemId) {
    if (_cart == null) return 0;
    final item = _cart!.items.firstWhere(
      (item) => item.menuItem.itemId == itemId,
      orElse: () => CartItem(
        menuItem: MenuItem(
          itemId: '',
          outletId: '',
          categoryId: '',
          name: '',
          description: '',
          price: 0,
          stats: MenuItemStats(),
        ),
        quantity: 0,
      ),
    );
    return item.quantity;
  }
}
