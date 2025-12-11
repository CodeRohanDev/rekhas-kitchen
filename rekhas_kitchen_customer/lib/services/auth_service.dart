import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:rekhas_kitchen_customer/config/app_config.dart';
import 'package:rekhas_kitchen_customer/models/user_model.dart';
import 'package:rekhas_kitchen_customer/utils/helpers.dart';

class AuthService {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;
  final GoogleSignIn _googleSignIn = GoogleSignIn();

  User? get currentUser => _auth.currentUser;
  Stream<User?> get authStateChanges => _auth.authStateChanges();

  // Sign in with Google
  Future<UserCredential?> signInWithGoogle() async {
    try {
      final GoogleSignInAccount? googleUser = await _googleSignIn.signIn();
      if (googleUser == null) return null;

      final GoogleSignInAuthentication googleAuth = await googleUser.authentication;
      final credential = GoogleAuthProvider.credential(
        accessToken: googleAuth.accessToken,
        idToken: googleAuth.idToken,
      );

      final userCredential = await _auth.signInWithCredential(credential);
      
      // Create or update user profile
      if (userCredential.user != null) {
        await createOrUpdateUser(
          userId: userCredential.user!.uid,
          phone: userCredential.user!.phoneNumber ?? '',
          name: userCredential.user!.displayName,
          email: userCredential.user!.email,
        );
      }
      
      return userCredential;
    } catch (e) {
      rethrow;
    }
  }

  // Sign in with Email & Password
  Future<UserCredential?> signInWithEmail({
    required String email,
    required String password,
  }) async {
    try {
      final userCredential = await _auth.signInWithEmailAndPassword(
        email: email,
        password: password,
      );
      
      // Update last login
      if (userCredential.user != null) {
        await _firestore
            .collection(AppConfig.usersCollection)
            .doc(userCredential.user!.uid)
            .update({'lastLogin': DateTime.now().toIso8601String()});
      }
      
      return userCredential;
    } catch (e) {
      rethrow;
    }
  }

  // Sign up with Email & Password
  Future<UserCredential?> signUpWithEmail({
    required String email,
    required String password,
    required String name,
    String? phone,
  }) async {
    try {
      final userCredential = await _auth.createUserWithEmailAndPassword(
        email: email,
        password: password,
      );
      
      // Update display name
      await userCredential.user?.updateDisplayName(name);
      
      // Create user profile
      if (userCredential.user != null) {
        await createOrUpdateUser(
          userId: userCredential.user!.uid,
          phone: phone ?? '',
          name: name,
          email: email,
        );
      }
      
      return userCredential;
    } catch (e) {
      rethrow;
    }
  }

  // Send password reset email
  Future<void> sendPasswordResetEmail(String email) async {
    try {
      await _auth.sendPasswordResetEmail(email: email);
    } catch (e) {
      rethrow;
    }
  }

  // Send OTP
  Future<void> sendOTP({
    required String phoneNumber,
    required Function(String verificationId) onCodeSent,
    required Function(String error) onError,
  }) async {
    try {
      await _auth.verifyPhoneNumber(
        phoneNumber: '+91$phoneNumber',
        verificationCompleted: (PhoneAuthCredential credential) async {
          await _auth.signInWithCredential(credential);
        },
        verificationFailed: (FirebaseAuthException e) {
          onError(e.message ?? 'Verification failed');
        },
        codeSent: (String verificationId, int? resendToken) {
          onCodeSent(verificationId);
        },
        codeAutoRetrievalTimeout: (String verificationId) {},
        timeout: const Duration(seconds: 60),
      );
    } catch (e) {
      onError(e.toString());
    }
  }

  // Verify OTP
  Future<UserCredential?> verifyOTP({
    required String verificationId,
    required String otp,
  }) async {
    try {
      PhoneAuthCredential credential = PhoneAuthProvider.credential(
        verificationId: verificationId,
        smsCode: otp,
      );
      return await _auth.signInWithCredential(credential);
    } catch (e) {
      rethrow;
    }
  }

  // Create or update user in Firestore
  Future<void> createOrUpdateUser({
    required String userId,
    required String phone,
    String? name,
    String? email,
  }) async {
    try {
      final userDoc = await _firestore
          .collection(AppConfig.usersCollection)
          .doc(userId)
          .get();

      if (!userDoc.exists) {
        // Create new user
        final newUser = UserModel(
          userId: userId,
          name: name ?? '',
          phone: phone,
          email: email,
          createdAt: DateTime.now(),
          lastLogin: DateTime.now(),
          referralCode: Helpers.generateReferralCode(userId),
          stats: UserStats(),
        );
        
        await _firestore
            .collection(AppConfig.usersCollection)
            .doc(userId)
            .set(newUser.toMap());
      } else {
        // Update last login
        await _firestore
            .collection(AppConfig.usersCollection)
            .doc(userId)
            .update({
          'lastLogin': DateTime.now().toIso8601String(),
        });
      }
    } catch (e) {
      rethrow;
    }
  }

  // Get user data
  Future<UserModel?> getUserData(String userId) async {
    try {
      final doc = await _firestore
          .collection(AppConfig.usersCollection)
          .doc(userId)
          .get();
      
      if (doc.exists) {
        return UserModel.fromMap(doc.data()!, doc.id);
      }
      return null;
    } catch (e) {
      rethrow;
    }
  }

  // Sign out
  Future<void> signOut() async {
    await _auth.signOut();
  }
}
