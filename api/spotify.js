// What Parthiv has been listening to, for the About section.
//
// Runs on the server, so the Spotify keys stay there. It reads three values
// from the environment and never sends them, or any token, to the browser:
//   SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN
// The browser only ever receives song and artist names, pictures and links.

const TOKEN_URL = 'https://accounts.spotify.com/api/token';
const API = 'https://api.spotify.com/v1';

async function accessToken() {
  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  const refresh = process.env.SPOTIFY_REFRESH_TOKEN;
  if (!id || !secret || !refresh) {
    // Names only, never values, so a developer can see which line is missing.
    const missing = [
      !id && 'SPOTIFY_CLIENT_ID',
      !secret && 'SPOTIFY_CLIENT_SECRET',
      !refresh && 'SPOTIFY_REFRESH_TOKEN',
    ].filter(Boolean);
    throw new Error(`not-configured: missing ${missing.join(', ')}`);
  }

  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }),
  });
  if (!response.ok) throw new Error(`token-${response.status}`);
  const body = await response.json();
  if (!body.access_token) throw new Error('token-missing');
  return body.access_token;
}

async function get(path, token) {
  const response = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error(`spotify-${response.status}`);
  return response.json();
}

// Spotify lists pictures largest first. A middle one is sharp enough for a thumbnail.
function picture(images) {
  if (!Array.isArray(images) || images.length === 0) return null;
  return (images[1] ?? images[0]).url ?? null;
}

/** The most played songs of the last four weeks and artists of the last six months. */
export async function loadMusic() {
  const token = await accessToken();
  const [tracks, artists] = await Promise.all([
    get('/me/top/tracks?time_range=short_term&limit=5', token),
    get('/me/top/artists?time_range=medium_term&limit=6', token),
  ]);
  return {
    tracks: (tracks.items ?? []).map((track) => ({
      name: track.name,
      artists: (track.artists ?? []).map((artist) => artist.name).join(', '),
      url: track.external_urls?.spotify ?? null,
      image: picture(track.album?.images),
      cover: track.album?.images?.[0]?.url ?? picture(track.album?.images),
    })),
    artists: (artists.items ?? []).map((artist) => ({
      name: artist.name,
      url: artist.external_urls?.spotify ?? null,
    })),
  };
}

export default async function handler(_request, response) {
  try {
    const music = await loadMusic();
    // Ask Spotify at most once an hour, however many people open the page.
    response.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    response.status(200).json(music);
  } catch {
    // The page hides the music section when this fails, so nothing looks broken.
    response.setHeader('Cache-Control', 'no-store');
    response.status(503).json({ error: 'unavailable' });
  }
}
