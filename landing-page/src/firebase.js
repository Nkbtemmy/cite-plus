/* eslint-disable */
import firebase from 'firebase'

/* eslint-disable */
import app from '@firebase/app';
/* eslint-disable */
const firebaseConfig = {
    apiKey: "AIzaSyDNSiMJfFmmHSLZNkPoQ-jTM7WZRUTA4nc",
    authDomain: "citeplus-demo.firebaseapp.com",
    projectId: "citeplus-demo",
    storageBucket: "citeplus-demo.appspot.com",
    messagingSenderId: "497177211752",
    appId: "1:497177211752:web:21309c5ade2eedb9779cdd"
};
export const FireApp = app.initializeApp(firebaseConfig);
export const DataBase = FireApp.firestore();
DataBase.settings({ timestampsInSnapshots: true, merge: true })


export const Auth = app.auth();
// export const GoogleProvider = new firebase.auth.GoogleAuthProvider();
// export const signUpCustom = firebase.auth.signInWithPopup(GoogleProvider).then(function (result) {
//     console.log(result.user)
// })
// export const StorageFirebase = firebase.storage();