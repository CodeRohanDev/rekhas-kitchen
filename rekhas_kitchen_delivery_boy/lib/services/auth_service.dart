import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:rekhas_kitchen_delivery_boy/config/app_config.dart';
import 'package:rekhas_kitchen_delivery_boy/models/delivery_model.dart';

class AuthService {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;

  User? get currentUser => _auth.currentUser;
  Stream<User?> get authStateChanges => _auth.authStateChanges();

  // Sign in with phone (simplified - using email for demo)
  Future<DeliveryPartner?> signInWithPhone({
    required String phone,
    required String password,
  }) async {
    try {
      // For demo, using email format: phone@delivery.rekhas.com
      final email = '$phone@delivery.rekhas.com';
      final userCredential = await _auth.signInWithEmailAndPassword(
        email: email,
        password: password,
      );

      if (userCredential.user != null) {
        final deliveryData = await getDeliveryPartnerData(userCredential.user!.uid);
        if (deliveryData == null) {
          await _auth.signOut();
          throw Exception('Not authorized as delivery partner');
        }
        return deliveryData;
      }
      return null;
    } catch (e) {
      rethrow;
    }
  }

  // Get delivery partner data
  Future<DeliveryPartner?> getDeliveryPartnerData(String deliveryId) async {
    try {
      final doc = await _firestore
          .collection(AppConfig.deliveryCollection)
          .doc(deliveryId)
          .get();

      if (doc.exists) {
        return DeliveryPartner.fromMap(doc.data()!, doc.id);
      }
      return null;
    } catch (e) {
      rethrow;
    }
  }

  // Update online status
  Future<void> updateOnlineStatus(String deliveryId, bool isOnline) async {
    try {
      await _firestore
          .collection(AppConfig.deliveryCollection)
          .doc(deliveryId)
          .update({'isOnline': isOnline});
    } catch (e) {
      rethrow;
    }
  }

  // Update FCM token
  Future<void> updateFcmToken(String deliveryId, String token) async {
    try {
      await _firestore
          .collection(AppConfig.deliveryCollection)
          .doc(deliveryId)
          .update({'fcmToken': token});
    } catch (e) {
      // Ignore
    }
  }

  // Sign out
  Future<void> signOut() async {
    await _auth.signOut();
  }
}
