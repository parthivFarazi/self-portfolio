import { useEffect, useState } from 'react';

interface Track {
  name: string;
  artists: string;
  url: string | null;
  image: string | null;
  cover?: string | null;
}

interface Artist {
  name: string;
  url: string | null;
}

interface MusicData {
  tracks: Track[];
  artists: Artist[];
}

function isMusic(value: unknown): value is MusicData {
  const data = value as MusicData | null;
  return !!data && Array.isArray(data.tracks) && data.tracks.length > 0 && Array.isArray(data.artists);
}

/**
 * What I have been listening to, from my own Spotify account.
 * It shows nothing at all until real data arrives, so a slow or failed
 * request never leaves a broken box on the page.
 */
// Kept after the first answer, so reopening the home page shows it at once.
let kept: MusicData | null = null;

export function Music() {
  const [music, setMusic] = useState<MusicData | null>(kept);

  useEffect(() => {
    if (kept) return;
    let live = true;
    fetch('/api/spotify')
      .then((response) => (response.ok ? response.json() : null))
      .then((data: unknown) => {
        if (!isMusic(data)) return;
        kept = data;
        if (live) setMusic(data);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  if (!music) return null;

  const first = music.tracks[0];
  const cover = first.cover ?? first.image;

  const number = (k: number) => String(k + 1).padStart(2, '0');

  return (
    <div className="v2-music v2-music-top">
      <h3>What I am listening to</h3>
      {/* The song I have played most: a record half out of its sleeve, with its
          name beside it. It is number one, and the list underneath carries on from it. */}
      <div className="v2-first">
        <a
          className="v2-record"
          href={first.url ?? 'https://open.spotify.com'}
          target="_blank"
          rel="noopener noreferrer"
          aria-hidden="true"
          tabIndex={-1}
        >
          <span className="v2-record-art">
            <span className="v2-record-disc" />
            {cover ? <img src={cover} alt="" width="150" height="150" decoding="async" /> : <span className="v2-record-blank" />}
          </span>
        </a>
        <a className="v2-first-name" href={first.url ?? 'https://open.spotify.com'} target="_blank" rel="noopener noreferrer">
          <span className="v2-track-no" aria-hidden="true">
            {number(0)}
          </span>
          <strong>{first.name}</strong>
          <em>{first.artists}</em>
        </a>
      </div>
      <ol className="v2-tracks" start={2}>
        {music.tracks.slice(1).map((track, k) => (
          <li key={`${track.name} ${track.artists}`}>
            <a href={track.url ?? 'https://open.spotify.com'} target="_blank" rel="noopener noreferrer">
              <span className="v2-track-no" aria-hidden="true">
                {number(k + 1)}
              </span>
              {track.image ? <img src={track.image} alt="" width="44" height="44" loading="lazy" decoding="async" /> : null}
              <span className="v2-track-name">
                <strong>{track.name}</strong>
                <em>{track.artists}</em>
              </span>
            </a>
          </li>
        ))}
      </ol>
      <p className="v2-credit">
        My most played songs of the last four weeks, from{' '}
        <a href="https://open.spotify.com" target="_blank" rel="noopener noreferrer">
          Spotify
        </a>
        .
      </p>
      {music.artists.length > 0 ? (
        <p className="v2-artists">
          The artists I play most:{' '}
          {music.artists.map((artist, k) => (
            <span key={artist.name}>
              {k > 0 ? ', ' : ''}
              <a href={artist.url ?? 'https://open.spotify.com'} target="_blank" rel="noopener noreferrer">
                {artist.name}
              </a>
            </span>
          ))}
          .
        </p>
      ) : null}
    </div>
  );
}
