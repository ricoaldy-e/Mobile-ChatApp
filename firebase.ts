import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  setDoc,
  doc,
  getDocs,
  where,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  CollectionReference,
  DocumentData,
} from "firebase/firestore";
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA6NgCaB1mN6e4swTURnkdjfv5IReUZL9s",
  authDomain: "projectchatapp-c70a1.firebaseapp.com",
  projectId: "projectchatapp-c70a1",
  storageBucket: "projectchatapp-c70a1.firebasestorage.app",
  messagingSenderId: "634225433470",
  appId: "1:634225433470:web:54a5eefc2c8beba475712f"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export const messagesCollection = collection(db, "messages") as CollectionReference<DocumentData>;
export const usersCollection = collection(db, "users") as CollectionReference<DocumentData>;

export {
  collection,
  addDoc,
  setDoc,
  doc,
  getDocs,
  where,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
};