const $ = selector => document.querySelector(selector);
async function api(url, options = {}) { const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options }); const data = await response.json(); if (!response.ok)
    throw new Error(data.error || 'Request failed.'); return data; }
const auth = $('#auth');
const dashboard = $('#dashboard');
const authForm = $('#auth-form');
let mode = 'login';
function showMessage(element, message, error = false) { element.textContent = message; element.classList.toggle('error', error); }
function switchMode(next) { mode = next; $('#auth-title').textContent = mode === 'login' ? 'Welcome back' : 'Create an account'; $('#username-field').classList.toggle('hidden', mode === 'login'); $('#username').required = mode === 'register'; $('#auth-submit').textContent = mode === 'login' ? 'Sign in' : 'Create account'; $('#switch-mode').textContent = mode === 'login' ? 'Need an account? Register' : 'Already registered? Sign in'; showMessage($('#auth-message'), ''); }
$('#switch-mode').addEventListener('click', () => switchMode(mode === 'login' ? 'register' : 'login'));
authForm.addEventListener('submit', async (event) => { event.preventDefault(); const data = Object.fromEntries(new FormData(authForm)); try {
    const result = await api('/api/' + mode, { method: 'POST', body: JSON.stringify(data) });
    if (mode === 'register') {
        switchMode('login');
        showMessage($('#auth-message'), result.message);
    }
    else {
        authForm.reset();
        await enter();
    }
}
catch (e) {
    showMessage($('#auth-message'), e.message, true);
} });
async function enter() { const user = await api('/api/me'); $('#welcome').textContent = `Hello, ${user.username}.`; auth.classList.add('hidden'); dashboard.classList.remove('hidden'); }
$('#logout').addEventListener('click', async () => { try {
    await api('/api/logout', { method: 'POST' });
    dashboard.classList.add('hidden');
    auth.classList.remove('hidden');
    switchMode('login');
}
catch (e) {
    showMessage($('#dashboard-message'), e.message, true);
} });
enter().catch(() => { });
