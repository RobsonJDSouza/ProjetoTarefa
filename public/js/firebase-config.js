// ========================================
// IMPORTAÇÕES
// ========================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";

// ========================================
// CONFIGURAÇÃO DO FIREBASE
// ========================================
export const config = {
    apiKey: "AIzaSyDwbkQl5rk4xAK8886ElQqTFEpowvbUoUs",
    authDomain: "tarefadiaria-11d67.firebaseapp.com",
    databaseURL: "https://tarefadiaria-11d67-default-rtdb.firebaseio.com/",
    projectId: "tarefadiaria-11d67",
    appId: "1:153481539167:web:86b213549a56e4b284f5ea"
};

// ========================================
// INICIALIZAÇÃO
// ========================================
export const app = initializeApp(config);
export const auth = getAuth(app);
export const db = getDatabase(app);

// ========================================
// ADMINISTRADORES
// ========================================
export const ADMIN_UIDS = [
    "YDXrAREJsOgyEUxdl7tGlDeIFkH2",
    "B8dYP45hYtMSHiBVOplrcN9MENq1",
    "8wygCA1NVbMreKPVO4h55Oawd5d2"
];