import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";
// The web app's Firebase settings. They aren't secret: every visitor's
// browser gets them, and the security rules decide what each signed-in
// person may do.
import firebaseConfig from "./firebaseConfig.json";

export const app = initializeApp(firebaseConfig);
export const auth = getAuth();
export const storage = getStorage();
export const db = getFirestore();
