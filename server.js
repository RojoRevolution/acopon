const express = require('express');
const fs = require('fs');
const path = require('path');

// ===================
// LOAD SECRETS
// Secrets are read from (in order of priority):
//   1. Real environment variables (e.g. set in cPanel > Setup Node.js App)
//   2. A .env file at the path in ENV_FILE (keep this OUTSIDE public_html)
//   3. A .env file next to this server.js (local development only; gitignored)
// ===================
function loadEnvFile(filePath) {
    if (!fs.existsSync(filePath)) return;
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
        if (line.trim().startsWith('#')) continue;
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*?)\s*$/);
        if (!match) continue;
        const key = match[1];
        const value = match[2].replace(/^(['"])(.*)\1$/, '$2');
        if (process.env[key] === undefined) process.env[key] = value;
    }
}

loadEnvFile(process.env.ENV_FILE || path.join(__dirname, '.env'));

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || '';
if (!GOOGLE_MAPS_API_KEY) {
    console.warn('GOOGLE_MAPS_API_KEY is not set; the map will not load.');
}

const PORT = process.env.PORT || 8080;
const PUBLIC_DIR = path.join(__dirname, 'public');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve index.html with the API key filled in. This route sits before the
// static middleware so the placeholder version is never served as-is.
// The template lives outside public/ so the web server can never serve the
// raw placeholder version directly.
const indexTemplate = fs.readFileSync(path.join(__dirname, 'views', 'index.html'), 'utf8');
const indexHtml = indexTemplate.replace(/%GOOGLE_MAPS_API_KEY%/g, encodeURIComponent(GOOGLE_MAPS_API_KEY));

app.get(['/', '/index.html'], (req, res) => {
    res.type('html').send(indexHtml);
});

// Set Up Paths
app.use(express.static(PUBLIC_DIR, { index: false }));

// ===================
// REQUIRE ROUTES HERE
// require('./routes/html-routes.js')(app);
// ====================

// Server Listener
app.listen(PORT, function () {
    console.log(`App vibing on Port: ${PORT}`);
});
