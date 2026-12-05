const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createAuthHandler } = require('./auth');
const { DatabaseSync } = require('node:sqlite');
fs.mkdirSync('data', { recursive: true });
const db = new DatabaseSync(process.env.DB_PATH || 'data/company.db');
db.exec('PRAGMA foreign_keys = ON');
db.exec(fs.readFileSync('schema.sql', 'utf8'));
const port = Number(process.env.PORT || 3000);
const send = (res, status, data) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(data)); };
function body(req) { return new Promise((resolve, reject) => { let raw = ''; req.on('data', chunk => { raw += chunk; if (raw.length > 10000)
    req.destroy(); }); req.on('end', () => { try {
    resolve(JSON.parse(raw || '{}'));
}
catch {
    reject(new Error('Invalid JSON'));
} }); req.on('error', reject); }); }
const handleAuth = createAuthHandler(db, send, body);
async function handle(req, res) {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const p = url.pathname;
    if (p.startsWith('/api/')) {
        // Reject cross-origin browser writes; the interface and API share an origin.
        if (!['GET', 'HEAD'].includes(req.method) && req.headers.origin && req.headers.origin !== `http://${req.headers.host}` && req.headers.origin !== `https://${req.headers.host}`)
            return send(res, 403, { error: 'Invalid origin.' });
        return handleAuth(req, res, p);
    }
    if (!['GET', 'HEAD'].includes(req.method))
        return send(res, 405, { error: 'Method not allowed.' });
    const file = p === '/' ? 'index.html' : p.slice(1);
    if (!/^[\w.-]+$/.test(file))
        return send(res, 404, { error: 'Not found.' });
    const target = path.join(__dirname, 'public', file);
    if (!fs.existsSync(target) || !fs.statSync(target).isFile())
        return send(res, 404, { error: 'Not found.' });
    const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
    res.writeHead(200, { 'Content-Type': `${types[path.extname(file)] || 'application/octet-stream'}; charset=utf-8`, 'X-Content-Type-Options': 'nosniff' });
    if (req.method === 'HEAD')
        return res.end();
    fs.createReadStream(target).pipe(res);
}
http.createServer((req, res) => handle(req, res).catch(err => { console.error(err); if (!res.headersSent)
    send(res, err.message === 'Invalid JSON' ? 400 : 500, { error: err.message === 'Invalid JSON' ? 'Invalid JSON.' : 'Something went wrong.' });
else
    res.end(); })).listen(port, () => console.log(`Northstar running at http://localhost:${port}`));
