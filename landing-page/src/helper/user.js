import { Auth, DataBase } from "../firebase";

export const doGetUserProfile = (uid, callback) => {
    return DataBase
        .collection("users")
        .doc(uid)
        .get()
        .then(callback);
};

export const doProfileUpdate = (profile) => {
    return DataBase
        .collection("users")
        .doc(Auth.currentUser.uid)
        .set(profile)
        .catch((error) => console.error("Error: ", error));
};