import type { CSSProperties } from 'react';
import { AvatarPortrait } from '@/components/quick-view/Avatar';
import { BoardHorizon } from './board/BoardScene';

const NAME = 'Parthiv Farazi';
const EMAIL = 'parthivfarazi@icloud.com';

const LINKS = [
  { label: 'Resume', href: '/resume.pdf' },
  { label: 'GitHub', href: 'https://github.com/parthivFarazi' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/parthiv-farazi-1aba8b223/' },
];

/**
 * The end of the page. The top of the page is the island at golden hour; this
 * is the same island after dark, with the lighthouse on and my name across the
 * bottom. My portrait looks over the top of the F.
 */
export function SignOff() {
  return (
    <footer className="v2-end" id="contact">
      <BoardHorizon />

      <div className="v2-end-night">
        <div className="v2-shell v2-end-body">
          <h2>Get in touch</h2>
          <p className="v2-end-goal">
            I am graduating from Georgia Tech in December 2026 and looking for a full-time software engineering role.
            Email is the quickest way to reach me.
          </p>
          <p className="v2-end-mail">
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
          <p className="v2-end-links">
            {LINKS.map((link) => (
              <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
                {link.label}
                <span aria-hidden="true"> ↗</span>
              </a>
            ))}
          </p>
        </div>

        <p className="v2-end-name v2-reveal" aria-hidden="true">
          {Array.from(NAME).map((letter, k) => (
            <span
              key={k}
              className={letter === 'F' ? 'v2-end-letter has-mascot' : 'v2-end-letter'}
              style={{ ['--k' as string]: k } as CSSProperties}
            >
              {letter === ' ' ? '\u00a0' : letter}
              {letter === 'F' ? (
                <span className="v2-end-mascot">
                  <AvatarPortrait size={240} className="v2-end-avatar" crest={false} bare />
                </span>
              ) : null}
            </span>
          ))}
        </p>

        <div className="v2-shell v2-end-foot">
          <span>Atlanta, Georgia</span>
          <a href="#top">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
