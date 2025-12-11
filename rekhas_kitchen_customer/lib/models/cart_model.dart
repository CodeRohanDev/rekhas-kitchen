import 'package:rekhas_kitchen_customer/models/menu_model.dart';

class CartItem {
  final MenuItem menuItem;
  int quantity;
  final List<CartCustomization> customizations;
  final String? specialInstructions;

  CartItem({
    required this.menuItem,
    this.quantity = 1,
    this.customizations = const [],
    this.specialInstructions,
  });

  double get totalPrice {
    double customizationTotal = customizations.fold(
      0.0,
      (sum, c) => sum + c.price,
    );
    return (menuItem.price + customizationTotal) * quantity;
  }

  Map<String, dynamic> toMap() {
    return {
      'itemId': menuItem.itemId,
      'name': menuItem.name,
      'price': menuItem.price,
      'quantity': quantity,
      'customizations': customizations.map((c) => c.toMap()).toList(),
      'specialInstructions': specialInstructions,
      'totalPrice': totalPrice,
    };
  }

  CartItem copyWith({
    MenuItem? menuItem,
    int? quantity,
    List<CartCustomization>? customizations,
    String? specialInstructions,
  }) {
    return CartItem(
      menuItem: menuItem ?? this.menuItem,
      quantity: quantity ?? this.quantity,
      customizations: customizations ?? this.customizations,
      specialInstructions: specialInstructions ?? this.specialInstructions,
    );
  }
}

class CartCustomization {
  final String name;
  final double price;

  CartCustomization({
    required this.name,
    required this.price,
  });

  Map<String, dynamic> toMap() {
    return {
      'name': name,
      'price': price,
    };
  }

  factory CartCustomization.fromMap(Map<String, dynamic> map) {
    return CartCustomization(
      name: map['name'] ?? '',
      price: (map['price'] ?? 0).toDouble(),
    );
  }
}

class Cart {
  final String outletId;
  final String outletName;
  final List<CartItem> items;

  Cart({
    required this.outletId,
    required this.outletName,
    this.items = const [],
  });

  int get totalItems => items.fold(0, (sum, item) => sum + item.quantity);

  double get subtotal => items.fold(0.0, (sum, item) => sum + item.totalPrice);

  bool get isEmpty => items.isEmpty;

  Cart copyWith({
    String? outletId,
    String? outletName,
    List<CartItem>? items,
  }) {
    return Cart(
      outletId: outletId ?? this.outletId,
      outletName: outletName ?? this.outletName,
      items: items ?? this.items,
    );
  }
}
