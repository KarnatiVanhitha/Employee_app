// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
//import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore"; 
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
export const firebaseConfig = {
  apiKey: "AIzaSyDHF9tFHOgcYyP3mLhcIv9njei7uSSPW4g",
  authDomain: "desidea-8d2fe.firebaseapp.com",
  projectId: "desidea-8d2fe",
  storageBucket: "desidea-8d2fe.firebasestorage.app",
  messagingSenderId: "227173735055",
  appId: "1:227173735055:web:1cdba55561f9f649516efa",
  measurementId: "G-0CPLVMRYZW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
//const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);

