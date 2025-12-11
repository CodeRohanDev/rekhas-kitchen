import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:geolocator/geolocator.dart';
import 'package:rekhas_kitchen_customer/models/outlet_model.dart';

class OutletService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;
  static const String _collection = 'outlets_v1';

  // Get all outlets
  Future<List<OutletModel>> getAllOutlets() async {
    try {
      final snapshot = await _firestore
          .collection(_collection)
          .where('status', isEqualTo: 'active')
          .get();

      return snapshot.docs
          .map((doc) => OutletModel.fromMap(doc.data(), doc.id))
          .toList();
    } catch (e) {
      rethrow;
    }
  }

  // Get outlets near user location
  Future<List<OutletModel>> getNearbyOutlets({
    required double userLat,
    required double userLng,
    double maxDistanceKm = 50,
  }) async {
    try {
      final outlets = await getAllOutlets();
      
      // Calculate distance for each outlet
      for (var outlet in outlets) {
        outlet.distanceKm = Geolocator.distanceBetween(
          userLat,
          userLng,
          outlet.lat,
          outlet.lng,
        ) / 1000; // Convert meters to km
      }

      // Filter by max distance and sort by distance
      final nearbyOutlets = outlets
          .where((outlet) => outlet.distanceKm! <= maxDistanceKm)
          .toList()
        ..sort((a, b) => a.distanceKm!.compareTo(b.distanceKm!));

      return nearbyOutlets;
    } catch (e) {
      rethrow;
    }
  }

  // Get single outlet by ID
  Future<OutletModel?> getOutletById(String outletId) async {
    try {
      final doc = await _firestore.collection(_collection).doc(outletId).get();
      
      if (doc.exists) {
        return OutletModel.fromMap(doc.data()!, doc.id);
      }
      return null;
    } catch (e) {
      rethrow;
    }
  }

  // Check if outlet delivers to location
  Future<bool> canDeliverToLocation({
    required String outletId,
    required double userLat,
    required double userLng,
  }) async {
    try {
      final outlet = await getOutletById(outletId);
      if (outlet == null) return false;

      final distance = Geolocator.distanceBetween(
        outlet.lat,
        outlet.lng,
        userLat,
        userLng,
      ) / 1000;

      return distance <= outlet.deliveryRadiusKm;
    } catch (e) {
      return false;
    }
  }

  // Stream outlets (for real-time updates)
  Stream<List<OutletModel>> streamOutlets() {
    return _firestore
        .collection(_collection)
        .where('status', isEqualTo: 'active')
        .snapshots()
        .map((snapshot) => snapshot.docs
            .map((doc) => OutletModel.fromMap(doc.data(), doc.id))
            .toList());
  }
}
