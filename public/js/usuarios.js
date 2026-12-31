// ========================================
// IMPORTAÇÕES
// ========================================
import { config } from './firebase-config.js';
import { save, watch } from './banco.js';
import { initializeApp, deleteApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import { getAuth, createUserWithEmailAndPassword, deleteUser } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';

// ========================================
// CADASTRAR USUÁRIO
// ========================================
export async function createUser(name, email, password) {
    // segunda instância: o admin continua logado
    const secondary = initializeApp(config, 'cadastro');
    const a = getAuth(secondary);

    try {
        const { user } = await createUserWithEmailAndPassword(a, email, password);

        try {
            await save(`usuarios/${user.uid}`, { nome: name, email, ativo: true });
        } catch (e) {
            await deleteUser(user); // evita conta sem perfil
            throw e;
        }

    } finally {
        await deleteApp(secondary);
    }
}

// ========================================
// LISTAR USUÁRIOS
// ========================================
export function listUsers(cb, err) {
    return watch('usuarios', cb, err);
}