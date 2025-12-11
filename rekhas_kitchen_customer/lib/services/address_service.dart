import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:rekhas_kitchen_customer/models/user_model.dart';
import 'package:rekhas_kitchen_customer/config/app_config.dart';

class AddressService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;
  final FirebaseAuth _auth = FirebaseAuth.instance;

  String? get _userId => _auth.currentUser?.uid;

  // Get all addresses for current user
  Future<List<AddressModel>> getAddresses() async {
    if (_userId == null) return [];

    try {
      final doc = await _firestore
          .collection(AppConfig.usersCollection)
          .doc(_userId)
          .get();

      if (!doc.exists) return [];

      final data = doc.data()!;
      final addresses = data['addresses'] as List? ?? [];
      
      return addresses
          .map((a) => AddressModel.fromMap(a as Map<String, dynamic>))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  // Add new address
  Future<void> addAddress(AddressModel address) async {
    if (_userId == null) throw Exception('User not logged in');

    try {
      await _firestore
          .collection(AppConfig.usersCollection)
          .doc(_userId)
          .update({
        'addresses': FieldValue.arrayUnion([address.toMap()]),
      });
    } catch (e) {
      rethrow;
    }
  }

  // Update address
  Future<void> updateAddress(AddressModel address) async {
    if (_userId == null) throw Exception('User not logged in');

    try {
      final addresses = await getAddresses();
      final index = addresses.indexWhere((a) => a.addressId == address.addressId);
      
      if (index >= 0) {
        addresses[index] = address;
        await _firestore
            .collection(AppConfig.usersCollection)
            .doc(_userId)
            .update({
          'addresses': addresses.map((a) => a.toMap()).toList(),
        });
      }
    } catch (e) {
      rethrow;
    }
  }

  // Delete address
  Future<void> deleteAddress(String addressId) async {
    if (_userId == null) throw Exception('User not logged in');

    try {
      final addresses = await getAddresses();
      addresses.removeWhere((a) => a.addressId == addressId);
      
      await _firestore
          .collection(AppConfig.usersCollection)
          .doc(_userId)
          .update({
        'addresses': addresses.map((a) => a.toMap()).toList(),
      });
    } catch (e) {
      rethrow;
    }
  }

  // Set default address
  Future<void> setDefaultAddress(String addressId) async {
    if (_userId == null) throw Exception('User not logged in');

    try {
      await _firestore
          .collection(AppConfig.usersCollection)
          .doc(_userId)
          .update({
        'defaultAddressId': addressId,
      });
    } catch (e) {
      rethrow;
    }
  }

  // Get default address ID
  Future<String?> getDefaultAddressId() async {
    if (_userId == null) return null;

    try {
      final doc = await _firestore
          .collection(AppConfig.usersCollection)
          .doc(_userId)
          .get();

      if (!doc.exists) return null;
      return doc.data()?['defaultAddressId'];
    } catch (e) {
      return null;
    }
  }
}
