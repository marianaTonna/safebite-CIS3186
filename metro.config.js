const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);

// Keep the normal Expo middleware and the backend's loopback-only listener.
if (process.env.EXPO_PUBLIC_MOBILE_PROXY === '1' && process.env.NODE_ENV !== 'production') {
    const enhance = config.server.enhanceMiddleware;
    config.server.enhanceMiddleware = (middleware, server) => {
        const next = enhance ? enhance(middleware, server) : middleware;
        return (req, res, done) => {
            if (!req.url.startsWith('/safebite-dev/')) return next(req, res, done);
            return mobileRequest(req, res);
        };
    };
}

const routes = new Set([
    'GET /health', 'GET /auth-test', 'POST /refresh-subscription',
    'POST /create-checkout-session', 'POST /create-portal-session',
]);

async function mobileRequest(req, res) {
    const ip = req.socket.localAddress.replace(/^::ffff:/, '');
    const address = ip + ':' + req.socket.localPort;
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname.slice('/safebite-dev'.length);
    res.setHeader('Cache-Control', 'no-store');
    if (req.headers.host !== address || !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)) {
        return res.writeHead(403).end();
    }

    if (req.method === 'GET' && path === '/subscription') {
        const state = url.searchParams.get('checkout');
        const status = ['success', 'cancelled'].includes(state) ? '?checkout=' + state : '';
        const link = `exp://${address}/--/subscription${status}`;
        return res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(
            '<meta name="viewport" content="width=device-width, initial-scale=1">' +
            '<main style="font:20px system-ui;text-align:center;padding:3rem 1rem">' +
            `<a href="${link}">Return to SafeBite in Expo Go</a></main>`
        );
    }

    // Forward only the known bodyless endpoints. Firebase verifies the bearer token.
    if (!routes.has(req.method + ' ' + path)) return res.writeHead(404).end();
    const headers = { 'x-safebite-expo': address };
    if (req.headers.authorization) headers.authorization = req.headers.authorization;
    res.setHeader('Content-Type', 'application/json');
    try {
        const upstream = await fetch('http://127.0.0.1:3000' + path, {
            method: req.method, headers, redirect: 'error', signal: AbortSignal.timeout(30000),
        });
        const body = await upstream.text();
        res.writeHead(upstream.status).end(body);
    } catch {
        res.writeHead(502).end(JSON.stringify({ error: 'Check the SafeBite backend on port 3000.' }));
    }
}

module.exports = config;
