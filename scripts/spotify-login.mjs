// One-time sign-in that lets the site read your Spotify top songs and artists.
//
// Run it yourself:   node scripts/spotify-login.mjs
// It opens Spotify in your browser, you press Agree, and it saves a refresh
// token into .env.local. The token is never printed.
//
// Before running, .env.local needs these two lines, from your app at
// developer.spotify.com/dashboard:
//   SPOTIFY_CLIENT_ID=...
//   SPOTIFY_CLIENT_SECRET=...
// and the app's Redirect URI must be exactly:  http://127.0.0.1:8888/callback
//
// Spotify's refresh tokens stop working after about six months. Run this again then.

import { execFile } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENV_FILE = path.join(ROOT, '.env.local');
const REDIRECT = 'http://127.0.0.1:8888/callback';
const SCOPE = 'user-top-read';

function readEnv() {
  if (!fs.existsSync(ENV_FILE)) return {};
  const values = {};
  for (const line of fs.readFileSync(ENV_FILE, 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match) values[match[1]] = match[2].replace(/^["']|["']$/g, '');
  }
  return values;
}

function saveRefreshToken(token) {
  const lines = fs.existsSync(ENV_FILE) ? fs.readFileSync(ENV_FILE, 'utf8').split('\n') : [];
  const kept = lines.filter((line) => !line.startsWith('SPOTIFY_REFRESH_TOKEN='));
  while (kept.length > 0 && kept[kept.length - 1] === '') kept.pop();
  kept.push(`SPOTIFY_REFRESH_TOKEN=${token}`, '');
  fs.writeFileSync(ENV_FILE, kept.join('\n'), { mode: 0o600 });
}

const env = readEnv();
if (!env.SPOTIFY_CLIENT_ID || !env.SPOTIFY_CLIENT_SECRET) {
  console.error('Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to .env.local first. See the top of this file.');
  process.exit(1);
}

const state = randomBytes(16).toString('hex');
const authorize = new URL('https://accounts.spotify.com/authorize');
authorize.search = new URLSearchParams({
  client_id: env.SPOTIFY_CLIENT_ID,
  response_type: 'code',
  redirect_uri: REDIRECT,
  scope: SCOPE,
  state,
}).toString();

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', REDIRECT);
  if (url.pathname !== '/callback') {
    response.writeHead(404).end();
    return;
  }
  const finish = (status, message) => {
    response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' }).end(message);
    server.close();
  };
  if (url.searchParams.get('state') !== state || !url.searchParams.get('code')) {
    finish(400, 'Sign-in was cancelled or did not match. Nothing was saved.');
    console.error('Sign-in was cancelled or did not match. Nothing was saved.');
    return;
  }
  try {
    const token = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({ grant_type: 'authorization_code', code: url.searchParams.get('code'), redirect_uri: REDIRECT }),
    });
    const body = await token.json();
    if (!token.ok || !body.refresh_token) throw new Error(body.error_description ?? body.error ?? `status ${token.status}`);
    saveRefreshToken(body.refresh_token);
    finish(200, 'Saved. You can close this tab.');
    console.log('Saved the refresh token to .env.local. Restart the dev server to see your music.');
  } catch (error) {
    finish(500, 'Spotify did not return a token. Nothing was saved.');
    console.error(`Spotify did not return a token: ${error.message}`);
  }
});

server.listen(8888, '127.0.0.1', () => {
  console.log('Opening Spotify in your browser. If it does not open, visit:');
  console.log(authorize.toString());
  // Set SPOTIFY_LOGIN_NO_OPEN=1 to open the address yourself.
  if (!process.env.SPOTIFY_LOGIN_NO_OPEN) {
    execFile(process.platform === 'darwin' ? 'open' : 'xdg-open', [authorize.toString()], () => {});
  }
});
