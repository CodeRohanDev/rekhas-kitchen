class OutletModel {
  final String outletId;
  final String name;
  final String address;
  final double lat;
  final double lng;
  final String city;
  final String pincode;
  final String status;
  final bool isAcceptingOrders;
  final String openTime;
  final String closeTime;
  final double deliveryRadiusKm;
  final String? gstNumber;
  final String? imageUrl;
  final OutletStats stats;
  
  // Calculated field (not in Firestore)
  double? distanceKm;

  OutletModel({
    required this.outletId,
    required this.name,
    required this.address,
    required this.lat,
    required this.lng,
    required this.city,
    required this.pincode,
    this.status = 'active',
    this.isAcceptingOrders = true,
    required this.openTime,
    required this.closeTime,
    this.deliveryRadiusKm = 5.0,
    this.gstNumber,
    this.imageUrl,
    required this.stats,
    this.distanceKm,
  });

  factory OutletModel.fromMap(Map<String, dynamic> map, String id) {
    return OutletModel(
      outletId: id,
      name: map['name'] ?? '',
      address: map['address'] ?? '',
      lat: (map['lat'] ?? 0).toDouble(),
      lng: (map['lng'] ?? 0).toDouble(),
      city: map['city'] ?? '',
      pincode: map['pincode'] ?? '',
      status: map['status'] ?? 'active',
      isAcceptingOrders: map['isAcceptingOrders'] ?? true,
      openTime: map['openTime'] ?? '09:00',
      closeTime: map['closeTime'] ?? '22:00',
      deliveryRadiusKm: (map['deliveryRadiusKm'] ?? 5.0).toDouble(),
      gstNumber: map['gstNumber'],
      imageUrl: map['imageUrl'],
      stats: OutletStats.fromMap(map['stats'] ?? {}),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'name': name,
      'address': address,
      'lat': lat,
      'lng': lng,
      'city': city,
      'pincode': pincode,
      'status': status,
      'isAcceptingOrders': isAcceptingOrders,
      'openTime': openTime,
      'closeTime': closeTime,
      'deliveryRadiusKm': deliveryRadiusKm,
      'gstNumber': gstNumber,
      'imageUrl': imageUrl,
      'stats': stats.toMap(),
      'version': 1,
    };
  }

  bool get isOpen {
    final now = DateTime.now();
    final currentTime = '${now.hour.toString().padLeft(2, '0')}:${now.minute.toString().padLeft(2, '0')}';
    return currentTime.compareTo(openTime) >= 0 && currentTime.compareTo(closeTime) <= 0;
  }
}

class OutletStats {
  final int totalOrders;
  final double revenue;
  final double ratings;

  OutletStats({
    this.totalOrders = 0,
    this.revenue = 0.0,
    this.ratings = 0.0,
  });

  factory OutletStats.fromMap(Map<String, dynamic> map) {
    return OutletStats(
      totalOrders: map['totalOrders'] ?? 0,
      revenue: (map['revenue'] ?? 0).toDouble(),
      ratings: (map['ratings'] ?? 0).toDouble(),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'totalOrders': totalOrders,
      'revenue': revenue,
      'ratings': ratings,
    };
  }
}
