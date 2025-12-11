class MenuCategory {
  final String categoryId;
  final String outletId;
  final String name;
  final bool isActive;
  final int sortOrder;

  MenuCategory({
    required this.categoryId,
    required this.outletId,
    required this.name,
    this.isActive = true,
    this.sortOrder = 0,
  });

  factory MenuCategory.fromMap(Map<String, dynamic> map, String id) {
    return MenuCategory(
      categoryId: id,
      outletId: map['outletId'] ?? '',
      name: map['name'] ?? '',
      isActive: map['isActive'] ?? true,
      sortOrder: map['sortOrder'] ?? 0,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'outletId': outletId,
      'name': name,
      'isActive': isActive,
      'sortOrder': sortOrder,
      'version': 1,
    };
  }
}

class MenuItem {
  final String itemId;
  final String outletId;
  final String categoryId;
  final String name;
  final String description;
  final double price;
  final double? oldPrice;
  final String? imageUrl;
  final bool veg;
  final List<String> tags;
  final bool isAvailable;
  final int preparationTimeMinutes;
  final int? inventoryCount;
  final MenuItemStats stats;

  MenuItem({
    required this.itemId,
    required this.outletId,
    required this.categoryId,
    required this.name,
    required this.description,
    required this.price,
    this.oldPrice,
    this.imageUrl,
    this.veg = true,
    this.tags = const [],
    this.isAvailable = true,
    this.preparationTimeMinutes = 15,
    this.inventoryCount,
    required this.stats,
  });

  factory MenuItem.fromMap(Map<String, dynamic> map, String id) {
    return MenuItem(
      itemId: id,
      outletId: map['outletId'] ?? '',
      categoryId: map['categoryId'] ?? '',
      name: map['name'] ?? '',
      description: map['description'] ?? '',
      price: (map['price'] ?? 0).toDouble(),
      oldPrice: map['oldPrice'] != null ? (map['oldPrice']).toDouble() : null,
      imageUrl: map['imageUrl'],
      veg: map['veg'] ?? true,
      tags: List<String>.from(map['tags'] ?? []),
      isAvailable: map['isAvailable'] ?? true,
      preparationTimeMinutes: map['preparationTimeMinutes'] ?? 15,
      inventoryCount: map['inventoryCount'],
      stats: MenuItemStats.fromMap(map['stats'] ?? {}),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'outletId': outletId,
      'categoryId': categoryId,
      'name': name,
      'description': description,
      'price': price,
      'oldPrice': oldPrice,
      'imageUrl': imageUrl,
      'veg': veg,
      'tags': tags,
      'isAvailable': isAvailable,
      'preparationTimeMinutes': preparationTimeMinutes,
      'inventoryCount': inventoryCount,
      'stats': stats.toMap(),
      'version': 1,
    };
  }

  bool get hasDiscount => oldPrice != null && oldPrice! > price;
  
  double get discountPercentage {
    if (!hasDiscount) return 0;
    return ((oldPrice! - price) / oldPrice!) * 100;
  }
}

class MenuItemStats {
  final double rating;
  final int ratingCount;
  final int orderedCount;

  MenuItemStats({
    this.rating = 0.0,
    this.ratingCount = 0,
    this.orderedCount = 0,
  });

  factory MenuItemStats.fromMap(Map<String, dynamic> map) {
    return MenuItemStats(
      rating: (map['rating'] ?? 0).toDouble(),
      ratingCount: map['ratingCount'] ?? 0,
      orderedCount: map['orderedCount'] ?? 0,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'rating': rating,
      'ratingCount': ratingCount,
      'orderedCount': orderedCount,
    };
  }
}
