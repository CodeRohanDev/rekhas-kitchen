import 'dart:async';
import 'package:geolocator/geolocator.dart';
import 'package:firebase_database/firebase_database.dart';
import 'package:rekhas_kitchen_delivery_boy/config/app_config.dart';

class LocationService {
  final FirebaseDatabase _database = FirebaseDatabase.instance;
  StreamSubscription<Position>? _positionSubscription;

  // Check location permission
  Future<bool> checkPermission() async {
    bool serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) return false;

    LocationPermission permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
      if (permission == LocationPermission.denied) return false;
    }

    if (permission == LocationPermission.deniedForever) return false;

    return true;
  }

  // Get current location
  Future<Position?> getCurrentLocation() async {
    try {
      final hasPermission = await checkPermission();
      if (!hasPermission) return null;

      return await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high,
      );
    } catch (e) {
      return null;
    }
  }

  // Start live location tracking
  void startTracking({
    required String deliveryId,
    required String orderId,
    Function(Position)? onLocationUpdate,
  }) {
    _positionSubscription?.cancel();

    _positionSubscription = Geolocator.getPositionStream(
      locationSettings: const LocationSettings(
        accuracy: LocationAccuracy.high,
        distanceFilter: 10, // Update every 10 meters
      ),
    ).listen((Position position) {
      // Update location in Realtime Database
      _updateLocationInDatabase(deliveryId, orderId, position);
      
      // Callback
      onLocationUpdate?.call(position);
    });
  }

  // Update location in Firebase Realtime Database
  Future<void> _updateLocationInDatabase(
    String deliveryId,
    String orderId,
    Position position,
  ) async {
    try {
      await _database.ref('${AppConfig.locationPath}/$orderId').set({
        'deliveryId': deliveryId,
        'lat': position.latitude,
        'lng': position.longitude,
        'heading': position.heading,
        'speed': position.speed,
        'timestamp': DateTime.now().toIso8601String(),
      });
    } catch (e) {
      // Ignore errors
    }
  }

  // Stop tracking
  void stopTracking(String? orderId) {
    _positionSubscription?.cancel();
    _positionSubscription = null;

    // Clear location from database
    if (orderId != null) {
      _database.ref('${AppConfig.locationPath}/$orderId').remove();
    }
  }

  // Calculate distance between two points
  double calculateDistance(
    double startLat,
    double startLng,
    double endLat,
    double endLng,
  ) {
    return Geolocator.distanceBetween(startLat, startLng, endLat, endLng) / 1000;
  }

  // Open maps for navigation
  Future<void> openMapsNavigation(double lat, double lng) async {
    final url = 'https://www.google.com/maps/dir/?api=1&destination=$lat,$lng&travelmode=driving';
    // Note: Use url_launcher to open this URL
  }

  void dispose() {
    _positionSubscription?.cancel();
  }
}
