import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, doc, getDocFromServer } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAW-w0XRArn-RsEOLRaJXrzAlEcRAEScIY",
  authDomain: "gen-lang-client-0889122906.firebaseapp.com",
  projectId: "gen-lang-client-0889122906",
  storageBucket: "gen-lang-client-0889122906.firebasestorage.app",
  messagingSenderId: "1017516756839",
  appId: "1:1017516756839:web:0a15bc1d74a5b66f45a9c2",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth & Firestore
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);

// Connect and test connection as requested in guidelines
async function testConnection() {
  try {
    const firestoreDatabaseId = "ai-studio-8f9ed7bb-6a96-4764-bc32-f58ac1ebdbbe";
    // We fetch a simple test document
    await getDocFromServer(doc(db, "test", "connection"));
    console.log("Firebase Connection Verified");
  } catch (error) {
    if (error instanceof Error && error.message.includes("client is offline")) {
      console.error("Please check your Firebase configuration or network status.");
    } else {
      console.log("Firebase connection response (expected normal if unseeded):", error);
    }
  }
}

testConnection();
