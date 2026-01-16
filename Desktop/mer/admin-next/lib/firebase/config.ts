// Firebase config - Database removed, only Auth and Storage remain
// Database functionality has been replaced with mock data services

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getStorage, FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyBD3RarLj_696emYW84zZ1tliP_Th1z6mM",
  authDomain: "sham-coffee.firebaseapp.com",
  projectId: "sham-coffee",
  storageBucket: "sham-coffee.firebasestorage.app",
  messagingSenderId: "483086837036",
  appId: "1:483086837036:web:2a6bf9084050ef399ef889"
};

// Initialize Firebase
let app: FirebaseApp;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

// Initialize services (Database removed - using mock data instead)
// export const database: Database = getDatabase(app); // REMOVED
export const auth: Auth = getAuth(app);
export const storage: FirebaseStorage = getStorage(app);

// Restaurant ID constant (kept for compatibility)
export const RESTAURANT_ID = 'restaurant-1';

export default app;



