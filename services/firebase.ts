// FIX: Corrected import for initializeApp. The error message suggests a potential version mismatch with the Firebase SDK. Since the rest of the application uses the v9 modular syntax, this maintains consistency with that pattern.
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC_Q7nDDFd5g0UpZgSDlUDd2gPD5oDkZ1s",
  authDomain: "expensetracker-8edda.firebaseapp.com",
  projectId: "expensetracker-8edda",
  storageBucket: "expensetracker-8edda.appspot.com",
  messagingSenderId: "355992086611",
  appId: "1:355992086611:web:701af3f06f66032e61bea6",
  measurementId: "G-1CJ0X79PPP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };