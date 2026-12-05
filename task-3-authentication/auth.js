const crypto = require('node:crypto');

// Keep registration, sessions, and access checks together.
function createAuthHandler(db, send, body) {
    const hash = value => crypto.createHash('sha256').update(value).digest('hex');
function currentUser(req) {
    const token = (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith('session='))?.slice(8);
    if (!token)
        return null;
    return db.prepare('SELECT users.id, users.username, users.email FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.token_hash = ? AND sessions.expires > ?').get(hash(token), Date.now());
}

    return async function handleAuth(req, res, p) {
        if (p === '/api/register' && req.method === 'POST') {
            const v = await body(req);
            const username = typeof v.username === 'string' ? v.username.trim() : '';
            const email = typeof v.email === 'string' ? v.email.trim().toLowerCase() : '';
            if (!/^[a-zA-Z0-9_]{3,30}$/.test(username) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || typeof v.password !== 'string' || v.password.length < 8 || v.password.length > 128)
                return send(res, 400, { error: 'Use a valid email, a 3-30 character username (letters, numbers or underscores), and a password of 8-128 characters.' });
            const salt = crypto.randomBytes(16).toString('hex');
            const passwordHash = salt + ':' + crypto.scryptSync(v.password, salt, 64).toString('hex');
            try {
                db.prepare('INSERT INTO users (username,email,password_hash) VALUES (?,?,?)').run(username, email, passwordHash);
            }
            catch (e) {
                if (e.code?.startsWith('ERR_SQLITE') && String(e.message).includes('UNIQUE'))
                    return send(res, 409, { error: 'That email or username is already registered.' });
                throw e;
            }
            return send(res, 201, { message: 'Account created. Please sign in.' });
        }
        if (p === '/api/login' && req.method === 'POST') {
            const v = await body(req);
            const user = typeof v.email === 'string' ? db.prepare('SELECT * FROM users WHERE email = ?').get(v.email.trim().toLowerCase()) : null;
            if (!user || typeof v.password !== 'string' || v.password.length > 128)
                return send(res, 401, { error: 'Invalid email or password.' });
            const [salt, stored] = user.password_hash.split(':');
            const actual = crypto.scryptSync(v.password, salt, 64);
            if (!crypto.timingSafeEqual(actual, Buffer.from(stored, 'hex')))
                return send(res, 401, { error: 'Invalid email or password.' });
            const token = crypto.randomBytes(32).toString('hex');
            db.prepare('DELETE FROM sessions WHERE expires <= ?').run(Date.now());
            db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(hash(token), user.id, Date.now() + 86400000);
            res.setHeader('Set-Cookie', `session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400${process.env.SECURE_COOKIE === 'true' ? '; Secure' : ''}`);
            return send(res, 200, { username: user.username });
        }
        if (p === '/api/logout' && req.method === 'POST') {
            const token = (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith('session='))?.slice(8);
            if (token)
                db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hash(token));
            res.setHeader('Set-Cookie', 'session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
            return send(res, 200, { message: 'Signed out.' });
        }
        const user = currentUser(req);
        if (!user)
            return send(res, 401, { error: 'Please sign in first.' });
        if (p === '/api/me' && req.method === 'GET')
            return send(res, 200, user);
        return send(res, 404, { error: 'Endpoint not found.' });
    };
}

module.exports = { createAuthHandler };
