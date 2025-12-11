class OrderModel {
  final String orderId;
  final String userId;
  final String outletId;
  final String outletName;
  final String? deliveryId;
  final String? staffId;
  final OrderPayment payment;
  final String status;
  final DateTime createdAt;
  final DateTime? updatedAt;
  final String? deliveryOTP;
  final DateTime? expectedDeliveryTime;
  final int? preparationTime;
  final DateTime? actualDeliveryTime;
  final String? cancellationReason;
  final OrderBreakdown breakdown;
  final DeliveryAddress deliveryAddress;
  final List<OrderItem> items;

  OrderModel({
    required this.orderId,
    required this.userId,
    required this.outletId,
    required this.outletName,
    this.deliveryId,
    this.staffId,
    required this.payment,
    this.status = 'pending',
    required this.createdAt,
    this.updatedAt,
    this.deliveryOTP,
    this.expectedDeliveryTime,
    this.preparationTime,
    this.actualDeliveryTime,
    this.cancellationReason,
    required this.breakdown,
    required this.deliveryAddress,
    required this.items,
  });

  factory OrderModel.fromMap(Map<String, dynamic> map, String id) {
    return OrderModel(
      orderId: id,
      userId: map['userId'] ?? '',
      outletId: map['outletId'] ?? '',
      outletName: map['outletName'] ?? '',
      deliveryId: map['deliveryId'],
      staffId: map['staffId'],
      payment: OrderPayment.fromMap(map['payment'] ?? {}),
      status: map['status'] ?? 'pending',
      createdAt: DateTime.parse(map['createdAt']),
      updatedAt: map['updatedAt'] != null ? DateTime.parse(map['updatedAt']) : null,
      deliveryOTP: map['deliveryOTP'],
      expectedDeliveryTime: map['expectedDeliveryTime'] != null
          ? DateTime.parse(map['expectedDeliveryTime'])
          : null,
      preparationTime: map['preparationTime'],
      actualDeliveryTime: map['actualDeliveryTime'] != null
          ? DateTime.parse(map['actualDeliveryTime'])
          : null,
      cancellationReason: map['cancellationReason'],
      breakdown: OrderBreakdown.fromMap(map['breakdown'] ?? {}),
      deliveryAddress: DeliveryAddress.fromMap(map['deliveryAddress'] ?? {}),
      items: (map['items'] as List?)
              ?.map((i) => OrderItem.fromMap(i))
              .toList() ??
          [],
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'userId': userId,
      'outletId': outletId,
      'outletName': outletName,
      'deliveryId': deliveryId,
      'staffId': staffId,
      'payment': payment.toMap(),
      'status': status,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt?.toIso8601String(),
      'deliveryOTP': deliveryOTP,
      'expectedDeliveryTime': expectedDeliveryTime?.toIso8601String(),
      'preparationTime': preparationTime,
      'actualDeliveryTime': actualDeliveryTime?.toIso8601String(),
      'cancellationReason': cancellationReason,
      'breakdown': breakdown.toMap(),
      'deliveryAddress': deliveryAddress.toMap(),
      'items': items.map((i) => i.toMap()).toList(),
      'version': 1,
    };
  }

  int get totalItemCount => items.fold(0, (sum, item) => sum + item.qty);
  
  String get statusDisplay {
    switch (status) {
      case 'pending': return 'New Order';
      case 'confirmed': return 'Confirmed';
      case 'preparing': return 'Preparing';
      case 'ready': return 'Ready';
      case 'picked_up': return 'Out for Delivery';
      case 'delivered': return 'Delivered';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  }
}

class OrderPayment {
  final String method;
  final String status;
  final String? transactionId;

  OrderPayment({
    this.method = 'cod',
    this.status = 'pending',
    this.transactionId,
  });

  factory OrderPayment.fromMap(Map<String, dynamic> map) {
    return OrderPayment(
      method: map['method'] ?? 'cod',
      status: map['status'] ?? 'pending',
      transactionId: map['transactionId'],
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'method': method,
      'status': status,
      'transactionId': transactionId,
    };
  }
}

class OrderBreakdown {
  final double subtotal;
  final double deliveryFee;
  final double gst;
  final double discount;
  final double walletUsed;
  final double total;

  OrderBreakdown({
    this.subtotal = 0.0,
    this.deliveryFee = 0.0,
    this.gst = 0.0,
    this.discount = 0.0,
    this.walletUsed = 0.0,
    this.total = 0.0,
  });

  factory OrderBreakdown.fromMap(Map<String, dynamic> map) {
    return OrderBreakdown(
      subtotal: (map['subtotal'] ?? 0).toDouble(),
      deliveryFee: (map['deliveryFee'] ?? 0).toDouble(),
      gst: (map['gst'] ?? 0).toDouble(),
      discount: (map['discount'] ?? 0).toDouble(),
      walletUsed: (map['walletUsed'] ?? 0).toDouble(),
      total: (map['total'] ?? 0).toDouble(),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'subtotal': subtotal,
      'deliveryFee': deliveryFee,
      'gst': gst,
      'discount': discount,
      'walletUsed': walletUsed,
      'total': total,
    };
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

  Map<String, dynamic> toMap() {
    return {
      'lat': lat,
      'lng': lng,
      'fullAddress': fullAddress,
    };
  }
}

class OrderItem {
  final String itemId;
  final String name;
  final int qty;
  final double price;
  final List<Map<String, dynamic>>? customizations;

  OrderItem({
    required this.itemId,
    required this.name,
    required this.qty,
    required this.price,
    this.customizations,
  });

  factory OrderItem.fromMap(Map<String, dynamic> map) {
    return OrderItem(
      itemId: map['itemId'] ?? '',
      name: map['name'] ?? '',
      qty: map['qty'] ?? 1,
      price: (map['price'] ?? 0).toDouble(),
      customizations: map['customizations'] != null
          ? List<Map<String, dynamic>>.from(map['customizations'])
          : null,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'itemId': itemId,
      'name': name,
      'qty': qty,
      'price': price,
      'customizations': customizations,
    };
  }
}
