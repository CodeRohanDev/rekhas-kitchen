import 'package:flutter/foundation.dart';
import 'package:geolocator/geolocator.dart';
import 'package:rekhas_kitchen_delivery_boy/models/delivery_model.dart';
import 'package:rekhas_kitchen_delivery_boy/services/auth_service.dart';
import 'package:rekhas_kitchen_delivery_boy/services/location_service.dart';

class DeliveryProvider extends ChangeNotifier {
  final AuthService _authService = AuthService();
  final LocationService _locationService = LocationService();
  
  DeliveryPartner? _partner;
  bool _isLoading = false;
  String? _error;
  bool _isOnline = false;
  Position? _currentPosition;

  DeliveryPartner? get partner => _partner;
  bool get isLoading => _isLoading;
  String? get error => _error;
  bool get isLoggedIn => _partner != null;
  bool get isOnline => _isOnline;
  Position? get currentPosition => _currentPosition;
  String get deliveryId => _partner?.deliveryId ?? '';
  String get outletId => _partner?.outletId ?? '';

  // Initialize
  Future<void> initialize() async {
    final user = _authService.currentUser;
    if (user != null) {
      _isLoading = true;
      notifyListeners();
      
      try {
        _partner = await _authService.getDeliveryPartnerData(user.uid);
        _isOnline = _partner?.isOnline ?? false;
      } catch (e) {
        _error = e.toString();
      }
      
      _isLoading = false;
      notifyListeners();
    }
  }

  // Login
  Future<bool> login(String phone, String password) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      _partner = await _authService.signInWithPhone(
        phone: phone,
        password: password,
      );
      _isOnline = _partner?.isOnline ?? false;
      _isLoading = false;
      notifyListeners();
      return _partner != null;
    } catch (e) {
      _error = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  // Toggle online status
  Future<void> toggleOnlineStatus() async {
    if (_partner == null) return;

    try {
      final newStatus = !_isOnline;
      await _authService.updateOnlineStatus(_partner!.deliveryId, newStatus);
      _isOnline = newStatus;
      notifyListeners();
    } catch (e) {
      _error = e.toString();
      notifyListeners();
    }
  }

  // Update current position
  void updatePosition(Position position) {
    _currentPosition = position;
    notifyListeners();
  }

  // Start location tracking
  void startTracking(String orderId) {
    if (_partner == null) return;
    
    _locationService.startTracking(
      deliveryId: _partner!.deliveryId,
      orderId: orderId,
      onLocationUpdate: (position) {
        _currentPosition = position;
        notifyListeners();
      },
    );
  }

  // Stop location tracking
  void stopTracking(String? orderId) {
    _locationService.stopTracking(orderId);
  }

  // Logout
  Future<void> logout() async {
    if (_partner != null) {
      await _authService.updateOnlineStatus(_partner!.deliveryId, false);
    }
    _locationService.stopTracking(null);
    await _authService.signOut();
    _partner = null;
    _isOnline = false;
    notifyListeners();
  }

  // Clear error
  void clearError() {
    _error = null;
    notifyListeners();
  }

  @override
  void dispose() {
    _locationService.dispose();
    super.dispose();
  }
}
