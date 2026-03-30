import { createContext } from "preact"
import { useContext, useEffect, useState } from "react"
import { Auth, DataBase } from "../../firebase"
import firebase from 'firebase'
import { route } from "preact-router"


const AuthContext = createContext()

export function useAuth() {
    return useContext(AuthContext)
}

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState()
    const [loading, setLoading] = useState(true)


    function signup(email, password, username) {


        return Auth.createUserWithEmailAndPassword(email, password).then((user) => {
            const displayName = username;

            return Auth.currentUser.updateProfile({ displayName }).then(() => {
                console.log(Auth.currentUser);
                const firstName = user.user.displayName.split(" ")[0];
                const lastName = user.user.displayName.split(" ")[1];
                return DataBase
                    .collection("users")
                    .doc(Auth.currentUser.uid)
                    .set({
                        firstName,
                        lastName,
                        email,
                        phone: "",
                        address: "",
                        user_id: Auth.currentUser.uid,
                        emailVerified: Auth.currentUser.emailVerified,
                        photoUrl: Auth.currentUser?.photoUrl || ""


                    });
            })
                .catch((error) => console.error("Error: ", error));
        })
    }

    // Signup with Google Account********
    const trySignInWithGoogle = async () => {
        const google = new firebase.auth.GoogleAuthProvider();
        google.addScope('https://www.googleapis.com/auth/contacts.readonly');
        Auth.signInWithPopup(google).then((result) => {
            /** @type {firebase.auth.OAuthCredential} */
            const credential = result.credential;
            if (result.additionalUserInfo.isNewUser == true) {
                // This gives you a Google Access Token. You can use it to access the Google API.
                const token = credential.accessToken;
                // The signed-in user info.
                const user = result.user;
                // console.log(credential, user)
                const firstName = user.displayName.split(" ")[0];
                const lastName = user.displayName.split(" ")[1];
                DataBase
                    .collection("users")
                    .doc(user.uid)
                    .set({
                        firstName,
                        lastName,
                        email: user.email,
                        phone: "",
                        address: "",
                        isAdmin: false,
                        displayName: user.displayName,
                        user_id: user.uid,
                        emailVerified: user.emailVerified,
                        photoUrl: user?.photoURL || "",
                        token
                    });
                route('/')

            } else {
                route('/')
            }


            // ...
        }).catch((error) => {
            // Handle Errors here.
            const errorCode = error.code;
            const errorMessage = error.message;
            // The email of the user's account used.
            const email = error.email;
            // The firebase.auth.AuthCredential type that was used.
            const credential = error.credential;
            console.log(errorCode, errorMessage, credential, email)
            // ...
        });
    }
    // ***************

    function login(email, password) {
        return Auth.signInWithEmailAndPassword(email, password)
    }

    function logout() {
        return Auth.signOut()
    }

    function resetPassword(email) {
        return Auth.sendPasswordResetEmail(email)
    }

    function updateEmail(email) {
        return currentUser.updateEmail(email)
    }

    function updatePassword(password) {
        return currentUser.updatePassword(password)
    }

    useEffect(() => {
        const unsubscribe = Auth.onAuthStateChanged(user => {
            setCurrentUser(user)
            setLoading(false)
        })

        return unsubscribe
    }, [])

    const value = {
        currentUser,
        login,
        signup,
        logout,
        resetPassword,
        updateEmail,
        updatePassword,
        trySignInWithGoogle
    }

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    )
}




