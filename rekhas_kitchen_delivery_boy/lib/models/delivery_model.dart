class DeliveryPartner {
  final String deliveryId;
  final String name;
  final String phone;
  final bool isOnline;
  final String vehicleType;
  final String vehicleNumber;
  final String outletId;
  final String? assignedOrderId;
  final DateTime? assignedAt;
  final int totalDeliveries;
  final double rating;
  final String? fcmToken;
  final DateTime createdAt;

  DeliveryPartner({
    required this.deliveryId,
    required this.name,
    required this.phone,
    this.isOnline = false,
    required this.vehicleType,
    required this.vehicleNumber,
    required this.outletId,
    this.assignedOrderId,
    this.assignedAt,
    this.totalDeliveries = 0,
    this.rating = 5.0,
    this.fcmToken,
    required this.createdAt,
  });

  factory DeliveryPartner.fromMap(Map<String, dynamic> map, String id) {
    return DeliveryPartner(
      deliveryId: id,
      name: map['name'] ?? '',
      phone: map['phone'] ?? '',
      isOnline: map['isOnline'] ?? false,
      vehicleType: map['vehicleType'] ?? 'bike',
      vehicleNumber: map['vehicleNumber'] ?? '',
      outletId: map['outletId'] ?? '',
      assignedOrderId: map['assignedOrderId'],
      assignedAt: map['assignedAt'] != null ? DateTime.parse(map['assignedAt']) : null,
      totalDeliveries: map['totalDeliveries'] ?? 0,
      rating: (map['rating'] ?? 5.0).toDouble(),
      fcmToken: map['fcmToken'],
      createdAt: map['createdAt'] != null 
          ? DateTime.parse(map['createdAt']) 
          : DateTime.now(),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'name': name,
      'phone': phone,
      'isOnline': isOnline,
      'vehicleType': vehicleType,
      'vehicleNumber': vehicleNumber,
      'outletId': outletId,
      'assignedOrderId': assignedOrderId,
      'assignedAt': assignedAt?.toIso8601String(),
      'totalDeliveries': totalDeliveries,
      'rating': rating,
      'fcmToken': fcmToken,
      'createdAt': createdAt.toIso8601String(),
      'version': 1,
    };
  }

  bool get hasActiveOrder => assignedOrderId != null;
}

class DeliveryEarning {
  final String date;
  final int deliveries;
  final double earnings;
  final double tips;

  DeliveryEarning({
    required this.date,
    required this.deliveries,
    required this.earnings,
    this.tips = 0.0,
  });

  double get total => earnings + tips;
}
