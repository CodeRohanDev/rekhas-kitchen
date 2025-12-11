import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:rekhas_kitchen_restaurant/config/app_config.dart';
import 'package:rekhas_kitchen_restaurant/models/staff_model.dart';

class AuthService {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;

  User? get currentUser => _auth.currentUser;
  Stream<User?> get authStateChanges => _auth.authStateChanges();

  // Sign in with Email & Password
  Future<StaffModel?> signInWithEmail({
    required String email,
    required String password,
  }) async {
    try {
      final userCredential = await _auth.signInWithEmailAndPassword(
        email: email,
        password: password,
      );

      if (userCredential.user != null) {
        // Get staff data
        final staffData = await getStaffData(userCredential.user!.uid);
        if (staffData == null) {
          await _auth.signOut();
          throw Exception('Not authorized as staff');
        }
        return staffData;
      }
      return null;
    } catch (e) {
      rethrow;
    }
  }

  // Get staff data from Firestore
  Future<StaffModel?> getStaffData(String staffId) async {
    try {
      final doc = await _firestore
          .collection(AppConfig.staffCollection)
          .doc(staffId)
          .get();

      if (doc.exists) {
        return StaffModel.fromMap(doc.data()!, doc.id);
      }
      return null;
    } catch (e) {
      rethrow;
    }
  }

  // Update FCM token
  Future<void> updateFcmToken(String staffId, String token) async {
    try {
      await _firestore
          .collection(AppConfig.staffCollection)
          .doc(staffId)
          .update({'fcmToken': token});
    } catch (e) {
      // Ignore errors
    }
  }

  // Sign out
  Future<void> signOut() async {
    await _auth.signOut();
  }
}
