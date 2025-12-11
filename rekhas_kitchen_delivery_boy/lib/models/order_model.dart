class OrderModel {
  final String orderId;
  final String userId;
  final String outletId;
  final String outletName;
  final String? deliveryId;
  final OrderPayment payment;
  final String status;
  final DateTime createdAt;
  final DateTime? updatedAt;
  final String? deliveryOTP;
  final DateTime? expectedDeliveryTime;
  final int? preparationTime;
  final OrderBreakdown breakdown;
  final DeliveryAddress deliveryAddress;
  final OutletAddress? outletAddress;
  final List<OrderItem> items;

  OrderModel({
    required this.orderId,
    required this.userId,
    required this.outletId,
    required this.outletName,
    this.deliveryId,
    required this.payment,
    this.status = 'pending',
    required this.createdAt,
    this.updatedAt,
    this.deliveryOTP,
    this.expectedDeliveryTime,
    this.preparationTime,
    required this.breakdown,
    required this.deliveryAddress,
    this.outletAddress,
    required this.items,
  });

  factory OrderModel.fromMap(Map<String, dynamic> map, String id) {
    return OrderModel(
      orderId: id,
      userId: map['userId'] ?? '',
      outletId: map['outletId'] ?? '',
      outletName: map['outletName'] ?? '',
      deliveryId: map['deliveryId'],
      payment: OrderPayment.fromMap(map['payment'] ?? {}),
      status: map['status'] ?? 'pending',
      createdAt: DateTime.parse(map['createdAt']),
      updatedAt: map['updatedAt'] != null ? DateTime.parse(map['updatedAt']) : null,
      deliveryOTP: map['deliveryOTP'],
      expectedDeliveryTime: map['expectedDeliveryTime'] != null
          ? DateTime.parse(map['expectedDeliveryTime'])
          : null,
      preparationTime: map['preparationTime'],
      breakdown: OrderBreakdown.fromMap(map['breakdown'] ?? {}),
      deliveryAddress: DeliveryAddress.fromMap(map['deliveryAddress'] ?? {}),
      outletAddress: map['outletAddress'] != null 
          ? OutletAddress.fromMap(map['outletAddress']) 
          : null,
      items: (map['items'] as List?)
              ?.map((i) => OrderItem.fromMap(i))
              .toList() ??
          [],
    );
  }

  int get totalItemCount => items.fold(0, (sum, item) => sum + item.qty);
  
  String get statusDisplay {
    switch (status) {
      case 'ready': return 'Ready for Pickup';
      case 'picked_up': return 'Out for Delivery';
      case 'delivered': return 'Delivered';
      default: return status;
    }
  }
}

class OrderPayment {
  final String method;
  final String status;

  OrderPayment({
    this.method = 'cod',
    this.status = 'pending',
  });

  factory OrderPayment.fromMap(Map<String, dynamic> map) {
    return OrderPayment(
      method: map['method'] ?? 'cod',
      status: map['status'] ?? 'pending',
    );
  }
}

class OrderBreakdown {
  final double subtotal;
  final double deliveryFee;
  final double total;

  OrderBreakdown({
    this.subtotal = 0.0,
    this.deliveryFee = 0.0,
    this.total = 0.0,
  });

  factory OrderBreakdown.fromMap(Map<String, dynamic> map) {
    return OrderBreakdown(
      subtotal: (map['subtotal'] ?? 0).toDouble(),
      deliveryFee: (map['deliveryFee'] ?? 0).toDouble(),
      total: (map['total'] ?? 0).toDouble(),
    );
  }
}

class DeliveryAddress {
  final double lat;
  final double lng;
  final String fullAddress;

  DeliveryAddress({
    required this.lat,
    required this.lng,
    required this.fullAddress,
  });

  factory DeliveryAddress.fromMap(Map<String, dynamic> map) {
    return DeliveryAddress(
      lat: (map['lat'] ?? 0).toDouble(),
      lng: (map['lng'] ?? 0).toDouble(),
      fullAddress: map['fullAddress'] ?? '',
    );
  }
}

class OutletAddress {
  final double lat;
  final double lng;
  final String address;

  OutletAddress({
    required this.lat,
    required this.lng,
    required this.address,
  });

  factory OutletAddress.fromMap(Map<String, dynamic> map) {
    return OutletAddress(
      lat: (map['lat'] ?? 0).toDouble(),
      lng: (map['lng'] ?? 0).toDouble(),
      address: map['address'] ?? '',
    );
  }
}

class OrderItem {
  final String itemId;
  final String name;
  final int qty;
  final double price;

  OrderItem({
    required this.itemId,
    required this.name,
    required this.qty,
    required this.price,
  });

  factory OrderItem.fromMap(Map<String, dynamic> map) {
    return OrderItem(
      itemId: map['itemId'] ?? '',
      name: map['name'] ?? '',
      qty: map['qty'] ?? 1,
      price: (map['price'] ?? 0).toDouble(),
    );
  }
}
