import 'package:firebase_core/firebase_core.dart';

class FirebaseConfig {
  static const firebaseOptions = FirebaseOptions(
    apiKey: "AIzaSyDMOLXXBkeYjuL3kx_OlMGeKDT0bmJQUQg",
    authDomain: "rekhas-kitchen.firebaseapp.com",
    projectId: "rekhas-kitchen",
    storageBucket: "rekhas-kitchen.firebasestorage.app",
    messagingSenderId: "476005146825",
    appId: "1:476005146825:web:977d279fa40c5cc56fed18",
    measurementId: "G-HDZG1QVDMJ",
  );

  static Future<void> initialize() async {
    await Firebase.initializeApp(
      options: firebaseOptions,
    );
  }
}
