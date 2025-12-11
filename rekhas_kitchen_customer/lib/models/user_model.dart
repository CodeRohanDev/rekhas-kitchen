class UserModel {
  final String userId;
  final String name;
  final String phone;
  final String? email;
  final String? profileImage;
  final String? fcmToken;
  final DateTime createdAt;
  final DateTime? lastLogin;
  final DateTime? lastOrderAt;
  final String? defaultAddressId;
  
  // Security
  final String accountStatus;
  final bool isBlocked;
  
  // Wallet
  final double walletBalance;
  final int walletTransactionsCount;
  final int loyaltyPoints;
  
  // Loyalty
  final int totalOrdersCompleted;
  final int loyaltyEligibleOrders;
  final int loyaltyRewardsClaimed;
  
  // Referral
  final String referralCode;
  final String? referredBy;
  final int successfulReferrals;
  final int referralRewardsClaimed;
  
  // Addresses
  final List<AddressModel> addresses;
  
  // Stats
  final UserStats stats;

  UserModel({
    required this.userId,
    required this.name,
    required this.phone,
    this.email,
    this.profileImage,
    this.fcmToken,
    required this.createdAt,
    this.lastLogin,
    this.lastOrderAt,
    this.defaultAddressId,
    this.accountStatus = 'active',
    this.isBlocked = false,
    this.walletBalance = 0.0,
    this.walletTransactionsCount = 0,
    this.loyaltyPoints = 0,
    this.totalOrdersCompleted = 0,
    this.loyaltyEligibleOrders = 0,
    this.loyaltyRewardsClaimed = 0,
    required this.referralCode,
    this.referredBy,
    this.successfulReferrals = 0,
    this.referralRewardsClaimed = 0,
    this.addresses = const [],
    required this.stats,
  });

  factory UserModel.fromMap(Map<String, dynamic> map, String id) {
    return UserModel(
      userId: id,
      name: map['name'] ?? '',
      phone: map['phone'] ?? '',
      email: map['email'],
      profileImage: map['profileImage'],
      fcmToken: map['fcmToken'],
      createdAt: DateTime.parse(map['createdAt']),
      lastLogin: map['lastLogin'] != null ? DateTime.parse(map['lastLogin']) : null,
      lastOrderAt: map['lastOrderAt'] != null ? DateTime.parse(map['lastOrderAt']) : null,
      defaultAddressId: map['defaultAddressId'],
      accountStatus: map['accountStatus'] ?? 'active',
      isBlocked: map['isBlocked'] ?? false,
      walletBalance: (map['walletBalance'] ?? 0).toDouble(),
      walletTransactionsCount: map['walletTransactionsCount'] ?? 0,
      loyaltyPoints: map['loyaltyPoints'] ?? 0,
      totalOrdersCompleted: map['totalOrdersCompleted'] ?? 0,
      loyaltyEligibleOrders: map['loyaltyEligibleOrders'] ?? 0,
      loyaltyRewardsClaimed: map['loyaltyRewardsClaimed'] ?? 0,
      referralCode: map['referralCode'] ?? '',
      referredBy: map['referredBy'],
      successfulReferrals: map['successfulReferrals'] ?? 0,
      referralRewardsClaimed: map['referralRewardsClaimed'] ?? 0,
      addresses: (map['addresses'] as List?)
              ?.map((a) => AddressModel.fromMap(a))
              .toList() ??
          [],
      stats: UserStats.fromMap(map['stats'] ?? {}),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'name': name,
      'phone': phone,
      'email': email,
      'profileImage': profileImage,
      'fcmToken': fcmToken,
      'createdAt': createdAt.toIso8601String(),
      'lastLogin': lastLogin?.toIso8601String(),
      'lastOrderAt': lastOrderAt?.toIso8601String(),
      'defaultAddressId': defaultAddressId,
      'accountStatus': accountStatus,
      'isBlocked': isBlocked,
      'walletBalance': walletBalance,
      'walletTransactionsCount': walletTransactionsCount,
      'loyaltyPoints': loyaltyPoints,
      'totalOrdersCompleted': totalOrdersCompleted,
      'loyaltyEligibleOrders': loyaltyEligibleOrders,
      'loyaltyRewardsClaimed': loyaltyRewardsClaimed,
      'referralCode': referralCode,
      'referredBy': referredBy,
      'successfulReferrals': successfulReferrals,
      'referralRewardsClaimed': referralRewardsClaimed,
      'addresses': addresses.map((a) => a.toMap()).toList(),
      'stats': stats.toMap(),
      'version': 1,
    };
  }
}

class AddressModel {
  final String addressId;
  final String label;
  final String fullAddress;
  final double lat;
  final double lng;
  final String? landmark;

  AddressModel({
    required this.addressId,
    required this.label,
    required this.fullAddress,
    required this.lat,
    required this.lng,
    this.landmark,
  });

  factory AddressModel.fromMap(Map<String, dynamic> map) {
    return AddressModel(
      addressId: map['addressId'] ?? '',
      label: map['label'] ?? '',
      fullAddress: map['fullAddress'] ?? '',
      lat: (map['lat'] ?? 0).toDouble(),
      lng: (map['lng'] ?? 0).toDouble(),
      landmark: map['landmark'],
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'addressId': addressId,
      'label': label,
      'fullAddress': fullAddress,
      'lat': lat,
      'lng': lng,
      'landmark': landmark,
    };
  }
}

class UserStats {
  final int totalOrders;
  final int cancelledOrders;
  final double avgRating;

  UserStats({
    this.totalOrders = 0,
    this.cancelledOrders = 0,
    this.avgRating = 0.0,
  });

  factory UserStats.fromMap(Map<String, dynamic> map) {
    return UserStats(
      totalOrders: map['totalOrders'] ?? 0,
      cancelledOrders: map['cancelledOrders'] ?? 0,
      avgRating: (map['avgRating'] ?? 0).toDouble(),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'totalOrders': totalOrders,
      'cancelledOrders': cancelledOrders,
      'avgRating': avgRating,
    };
  }
}
