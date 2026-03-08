import { boot } from 'quasar/wrappers'
// Import the modular functions
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database"; // For your RTDB URL

const firebaseConfig = {
  apiKey: "AIzaSyBQqCH4_YzRjvQ3ldIQBS7x1bHtMPMWW2I",
  authDomain: "boatnile-9430f.firebaseapp.com",
  databaseURL: "https://boatnile-9430f-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "boatnile-9430f",
  storageBucket: "boatnile-9430f.firebasestorage.app",
  messagingSenderId: "417650711554",
  appId: "1:417650711554:web:06f016f92ad095f1079b1b",
  measurementId: "G-3CG0L2L769"
};

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);
const rtdb = getDatabase(firebaseApp);

export default boot(({ app }) => {
  // This attaches Firestore to 'this.$db' in your components
  app.config.globalProperties.$db = db;
  // This attaches Realtime Database to 'this.$rtdb'
  app.config.globalProperties.$rtdb = rtdb;
})

// Exporting so you can use them outside of components if needed
export { db, rtdb };
