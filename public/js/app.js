import { auth, ADMIN_UIDS } from './firebase-config.js';
import { login, logout, observe, resetPassword } from './auth.js';
import { watch } from './banco.js';
import { createUser, listUsers } from './usuarios.js';
import { state, categories } from './estado.js';
import { renderAll, setPage, esc } from './dashboard.js';
import { save } from './banco.js';
import './chamados.js';
import './relatorios.js';

// ========================================
// FUNÇÃO AUXILIAR
// ========================================

const $ = id => document.getElementById(id);

let unsub = [];
let raw = {};

// ========================================
// LIMPAR DADOS
// ========================================

function clear() {
    unsub.forEach(f => f());

    unsub = [];
    raw = {};

    state.data = {};
    state.users = {};

// ========================================
// LIMPAR DADOS DA TELA
// ========================================
    $('userList').innerHTML = '';
    $('scope').innerHTML = '';
    $('userMessage').textContent = '';
}

// ========================================
// ATUALIZAR DADOS
// ========================================

function update() {
    const out = {};

    const ids = state.scope === 'all'
        ? Object.keys(raw)
        : [state.scope];

    for (const uid of ids) {

        for (const [date, r] of Object.entries(raw[uid] || {})) {

            if (!r || !r.counts) continue;

            const key = `${uid}_${date}`;

            out[key] = {
                uid,
                date,

                operator: state.users[uid]?.nome ||
                    (uid === state.uid
                        ? state.name
                        : 'Usuário não identificado'),

                counts: Object.fromEntries(
                    categories.map(([id]) => [
                        id,
                        Number(r.counts[id]) || 0
                    ])
                )
            };
        }
    }

    state.data = out;

    renderAll();
}

// ========================================
// FILTRO DE USUÁRIOS
// ========================================

function scopes() {
    const el = $('scope');

    el.innerHTML = '';

    const add = (v, n) => {
        const o = document.createElement('option');

        o.value = v;
        o.textContent = n;

        el.append(o);
    };

    add('all', 'Todos');
    add(state.uid, 'Meus dados');

    for (const [uid, u] of Object.entries(state.users)) {

        if (uid !== state.uid) {
            add(uid, u.nome || u.email || uid);
        }
    }

    el.value = state.scope;
}

// ========================================
// ALTERAÇÃO DO FILTRO
// ========================================

function scopeChange() {
    state.scope = $('scope').value;

    setPage('dashboard');

    update();
}

$('scope').onchange = scopeChange;

// ========================================
// LOGIN
// ========================================

$('loginForm').onsubmit = async e => {
    e.preventDefault();

    $('loginError').textContent = '';
    $('resetMessage').textContent = '';

    try {
        await login(
            $('email').value.trim(),
            $('password').value
        );

        $('password').value = '';

    } catch (e) {

        $('loginError').textContent =
            'Falha no login. Confira os dados e a configuração.';
    }
};

// ========================================
// ESQUECI MINHA SENHA
// ========================================

let resetTimer;

$('forgotPassword').onclick = () => {
    $('resetMessage').textContent = '';
    $('resetEmail').value = $('email').value;
    $('resetModal').showModal();
};

$('cancelReset').onclick = () => {
    $('resetModal').close();
};

// limpa o modal sempre que ele fechar
$('resetModal').onclose = () => {
    clearTimeout(resetTimer);
    $('resetForm').reset();
    $('resetMessage').textContent = '';
};

$('resetForm').onsubmit = async e => {
    e.preventDefault();

    const email = $('resetEmail').value.trim();
    const btn = e.target.querySelector('[type="submit"]');

    btn.disabled = true;
    btn.textContent = 'Enviando...';

    try {
        await resetPassword(email);

        // fecha na hora e avisa
        $('resetModal').close();
        alert('Se o e-mail estiver cadastrado, você receberá o link de recuperação.');

    } catch (e) {
        $('resetMessage').textContent =
            'Não foi possível enviar. Tente novamente.';

    } finally {
        btn.disabled = false;
        btn.textContent = 'Enviar link';
    }
};

// ========================================
// LOGOUT
// ========================================

$('logout').onclick = () => logout();

// ========================================
// CADASTRAR USUÁRIO
// ========================================

$('createUser').onsubmit = async e => {
    e.preventDefault();

    const btn = e.target.querySelector('button.primary');

    btn.disabled = true;

    try {

        await createUser(
            $('newName').value.trim(),
            $('newEmail').value.trim(),
            $('newPassword').value
        );

        e.target.reset();

        $('userMessage').textContent =
            'Usuário cadastrado.';

    } catch (e) {

        $('userMessage').textContent =
            'Erro no cadastro: ' + e.message +
            ' (se a conta já existir no Authentication, verifique o cadastro no banco.)';

    } finally {

        btn.disabled = false;
    }
};

// ========================================
// TRATAMENTO DE ERROS
// ========================================

function error(e) {
    alert('Erro de acesso ao banco: ' + e.message);
}

// ========================================
// MONITORAR AUTENTICAÇÃO
// ========================================

observe(user => {

    clear();

    $('app').classList.add('hidden');
    $('login').classList.remove('hidden');

    // Mostrar recuperação de senha
    document.querySelector('.forgot-password')
        .classList.remove('hidden');

    $('resetMessage').textContent = '';

    if (!user) return;

    state.uid = user.uid;
    state.admin = ADMIN_UIDS.includes(user.uid);
    state.name = user.email || 'Usuário';
    state.scope = state.admin ? 'all' : user.uid;

 // ========================================
    // INICIAR SISTEMA
    // ========================================

    const start = () => {

        $('login').classList.add('hidden');
        $('app').classList.remove('hidden');

        // Ocultar recuperação de senha após login
        document.querySelector('.forgot-password')
            .classList.add('hidden');

        $('usersNav').classList.toggle(
            'hidden',
            !state.admin
        );

        $('scopeBox').classList.toggle(
            'hidden',
            !state.admin
        );

        $('who').textContent =
            state.name + (state.admin ? ' · Admin' : '');

        $('operator').value = state.name;

        // ========================================
        // CHAMADOS: SOMENTE USUÁRIO COMUM
        // ========================================
        document
            .querySelectorAll('[data-page="chamados"], [data-goto="chamados"]')
            .forEach(el => el.classList.toggle('hidden', state.admin));

        setPage('dashboard');

        renderAll();
    };

    // ========================================
    // ACESSO ADMINISTRADOR
    // ========================================

    if (state.admin) {

        scopes();

        start();

        unsub.push(

            listUsers(users => {

                state.users = users;

                scopes();

                // ========================================
                // ADMIN: LISTA DE USUÁRIOS
                // ========================================
                $('userList').innerHTML =
                    '<h2>Usuários cadastrados</h2>' +

                    Object.entries(users)
                        .map(([uid, u]) =>
                            '<p>' +
                            esc(u.nome) +
                            ' — ' +
                            esc(u.email) +
                            (uid === auth.currentUser.uid ? '' :
                                ' <button type="button" data-delete-uid="' + esc(uid) +
                                '" data-nome="' + esc(u.nome) + '">Excluir</button>') +
                            '</p>'
                        )
                        .join('');

                update();

            }, error)

        );

        unsub.push(

            watch('registros', v => {

                raw = v;

                update();

            }, error)

        );

    } else {

        // ========================================
        // ACESSO USUÁRIO COMUM
        // ========================================

        unsub.push(

            watch('usuarios/' + user.uid, u => {

                if (!u || !u.ativo) {

                    $('loginError').textContent =
                        'Usuário não autorizado. Fale com o administrador.';

                    logout();
                    return;
                }

                state.name = u.nome || user.email;

                start();

            }, error)

        );

        unsub.push(

            watch('registros/' + user.uid, v => {

                raw = {
                    [user.uid]: v
                };

                update();

            }, error)

        );
    }
});

    // ========================================
    // ADMIN: EXCLUIR USUÁRIO
    // ========================================
document.addEventListener('click', async e => {
    const btn = e.target.closest('[data-delete-uid]');
    if (!btn) return;

    const { deleteUid, nome } = btn.dataset;
    if (deleteUid === auth.currentUser.uid) {
        alert('Você não pode excluir a sua própria conta.');
        return;
    }
    if (!confirm(`Excluir o usuário ${nome}?`)) return;

    btn.disabled = true;
    try {
        await save(`usuarios/${deleteUid}`, null); // null apaga
    } catch (err) {
        console.error(err);
        alert('Não foi possível excluir.');
        btn.disabled = false;
    }
});
// ========================================
// OLHINHO DA SENHA
// ========================================
['password', 'newPassword'].forEach(id => {
    const input = $(id);

    const box = document.createElement('div');
    box.className = 'senha-box';
    input.before(box);

    const eye = document.createElement('button');
    eye.type = 'button';
    eye.className = 'olho';

    const show = visible => {
        input.type = visible ? 'text' : 'password';
        eye.textContent = visible ? '🙈' : '👁️';
        eye.setAttribute('aria-label', visible ? 'Ocultar senha' : 'Mostrar senha');
    };

    eye.onclick = () => show(input.type === 'password');
    input.form.addEventListener('submit', () => show(false));

    box.append(input, eye);
    show(false);
});