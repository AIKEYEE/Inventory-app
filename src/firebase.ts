// firebase.ts
import { initializeApp } from "firebase/app"
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage"

export const firebaseConfig = {
  apiKey: "AIzaSyDBFTVlrSGDkQ73xmyKY-iTQQRL0SBIHMk",
  authDomain: "products-inventory-10962.firebaseapp.com",
  projectId: "products-inventory-10962",
  storageBucket: "products-inventory-10962.firebasestorage.app",
  messagingSenderId: "914887155166",
  appId: "1:914887155166:web:9fd676469c861e348c514f",
};

const firebaseImageConfig = {
  apiKey: "AIzaSyAiafiM-TFQe93gdJ8ZzitBPGRaVjKBKV0",
  authDomain: "ts-images.firebaseapp.com",
  projectId: "ts-images",
  storageBucket: "ts-images.appspot.com",
  messagingSenderId: "413558680261",
  appId: "1:413558680261:web:a6ae661ae942e9e853deac",
};

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
const imageApp = initializeApp(firebaseImageConfig, "imageApp");
export const storage = getStorage(imageApp)
