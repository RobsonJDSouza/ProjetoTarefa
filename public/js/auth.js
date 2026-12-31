import { auth } from './firebase-config.js';

import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';

// LOGIN
export const login = (email, password) =>
    signInWithEmailAndPassword(auth, email, password);

// LOGOUT
export const logout = () =>
    signOut(auth);

// MONITORAR AUTENTICAÇÃO
export const observe = cb =>
    onAuthStateChanged(auth, cb);

// RECUPERAR SENHA
export const resetPassword = email =>
    sendPasswordResetEmail(auth, email);