import 'package:flutter/foundation.dart';
import 'package:rekhas_kitchen_restaurant/models/staff_model.dart';
import 'package:rekhas_kitchen_restaurant/services/auth_service.dart';

class StaffProvider extends ChangeNotifier {
  final AuthService _authService = AuthService();
  
  StaffModel? _staff;
  bool _isLoading = false;
  String? _error;

  StaffModel? get staff => _staff;
  bool get isLoading => _isLoading;
  String? get error => _error;
  bool get isLoggedIn => _staff != null;
  String get outletId => _staff?.outletId ?? '';

  // Initialize - check if already logged in
  Future<void> initialize() async {
    final user = _authService.currentUser;
    if (user != null) {
      _isLoading = true;
      notifyListeners();
      
      try {
        _staff = await _authService.getStaffData(user.uid);
      } catch (e) {
        _error = e.toString();
      }
      
      _isLoading = false;
      notifyListeners();
    }
  }

  // Login
  Future<bool> login(String email, String password) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      _staff = await _authService.signInWithEmail(
        email: email,
        password: password,
      );
      _isLoading = false;
      notifyListeners();
      return _staff != null;
    } catch (e) {
      _error = e.toString();
      _isLoading = false;
      notifyListeners();
      return false;
    }
  }

  // Logout
  Future<void> logout() async {
    await _authService.signOut();
    _staff = null;
    notifyListeners();
  }

  // Clear error
  void clearError() {
    _error = null;
    notifyListeners();
  }
}
