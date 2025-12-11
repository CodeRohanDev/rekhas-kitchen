class StaffModel {
  final String staffId;
  final String name;
  final String phone;
  final String email;
  final String role; // manager, chef, packer
  final String outletId;
  final StaffPermissions permissions;
  final String? fcmToken;
  final DateTime createdAt;
  final bool isActive;

  StaffModel({
    required this.staffId,
    required this.name,
    required this.phone,
    required this.email,
    required this.role,
    required this.outletId,
    required this.permissions,
    this.fcmToken,
    required this.createdAt,
    this.isActive = true,
  });

  factory StaffModel.fromMap(Map<String, dynamic> map, String id) {
    return StaffModel(
      staffId: id,
      name: map['name'] ?? '',
      phone: map['phone'] ?? '',
      email: map['email'] ?? '',
      role: map['role'] ?? 'chef',
      outletId: map['outletId'] ?? '',
      permissions: StaffPermissions.fromMap(map['permissions'] ?? {}),
      fcmToken: map['fcmToken'],
      createdAt: map['createdAt'] != null 
          ? DateTime.parse(map['createdAt']) 
          : DateTime.now(),
      isActive: map['isActive'] ?? true,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'name': name,
      'phone': phone,
      'email': email,
      'role': role,
      'outletId': outletId,
      'permissions': permissions.toMap(),
      'fcmToken': fcmToken,
      'createdAt': createdAt.toIso8601String(),
      'isActive': isActive,
      'version': 1,
    };
  }

  bool get isManager => role == 'manager';
  bool get isChef => role == 'chef';
  bool get isPacker => role == 'packer';
}

class StaffPermissions {
  final bool manageOrders;
  final bool updateStatus;
  final bool manageInventory;
  final bool viewReports;

  StaffPermissions({
    this.manageOrders = true,
    this.updateStatus = true,
    this.manageInventory = false,
    this.viewReports = false,
  });

  factory StaffPermissions.fromMap(Map<String, dynamic> map) {
    return StaffPermissions(
      manageOrders: map['manageOrders'] ?? true,
      updateStatus: map['updateStatus'] ?? true,
      manageInventory: map['manageInventory'] ?? false,
      viewReports: map['viewReports'] ?? false,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'manageOrders': manageOrders,
      'updateStatus': updateStatus,
      'manageInventory': manageInventory,
      'viewReports': viewReports,
    };
  }

  // Default permissions by role
  factory StaffPermissions.forRole(String role) {
    switch (role) {
      case 'manager':
        return StaffPermissions(
          manageOrders: true,
          updateStatus: true,
          manageInventory: true,
          viewReports: true,
        );
      case 'chef':
        return StaffPermissions(
          manageOrders: true,
          updateStatus: true,
          manageInventory: false,
          viewReports: false,
        );
      case 'packer':
        return StaffPermissions(
          manageOrders: true,
          updateStatus: true,
          manageInventory: false,
          viewReports: false,
        );
      default:
        return StaffPermissions();
    }
  }
}
