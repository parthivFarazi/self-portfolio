import { PROJECTS, type WorkLink } from '@/work/projects';
import { THEMES, type ThemeKey } from '@/work/themes';
import { Cover, type CoverKey } from './Covers';
import { IslandFooter, IslandScene } from './IslandScene';
import './home.css';

type Link = WorkLink;

/** One card on the home page. Every project gets the same card, so none sits in another's shadow. */
interface Card {
  key: string;
  name: string;
  year: string;
  role: string;
  pitch: string;
  skills: string[];
  /** The project's own colour, the same one its page uses. */
  accent: string;
  /** Where the card's picture and main link go: the project's own page. */
  story: Link;
  /** Other places to go, such as the thing itself. */
  links: Link[];
  /** Which drawn cover the card shows. */
  cover: CoverKey;
}

const CONTACT: Link[] = [
  { label: 'Resume', href: '/resume.pdf' },
  { label: 'GitHub', href: 'https://github.com/parthivFarazi' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/parthiv-farazi-1aba8b223/' },
  { label: 'Email', href: 'mailto:parthivfarazi@icloud.com' },
];

const UPDT: Card = {
  key: 'updt',
  name: 'UPDT',
  year: '2026',
  role: 'Co-founder and CTO',
  pitch:
    'A complete analytics package for football teams. ScoutPro prepares staff for a match or a signing. Vision analyses the match afterwards from ordinary video.',
  skills: ['Computer vision', 'Product design', 'Full-stack web'],
  accent: THEMES.updt.accent,
  story: { label: 'Try the walkthrough', href: '/demo/scoutpro' },
  links: [{ label: 'Open the real app', href: '/scoutpro-app/', newTab: true }],
  cover: 'updt',
};

const VALUATIONS: Card = {
  key: 'valuations',
  name: 'College football valuations',
  year: '2025',
  role: 'Team project, published by The Athletic',
  pitch:
    'A valuation of every Power 4 football program. I built the datasets from each school\'s financial disclosures and the method that assigns shared money to football.',
  skills: ['Data extraction', 'Financial modelling', 'Cross-discipline teamwork'],
  accent: THEMES.valuations.accent,
  story: { label: 'How I built it', href: '/demo/valuations' },
  links: [
    {
      label: 'The Athletic',
      href: 'https://www.nytimes.com/athletic/6507297/2025/07/22/how-much-college-football-programs-worth/',
    },
  ],
  cover: 'valuations',
};

const ISLAND: Card = {
  key: 'island',
  name: '3D island',
  year: '2026',
  role: 'Personal project',
  pitch: 'A version of this portfolio built as a small island you can walk around, with a building for every project.',
  skills: ['Three.js', 'React', '3D design'],
  accent: '#a8553c',
  story: { label: 'Walk around', href: '/explore' },
  links: [],
  cover: 'island',
};

const PAGES = new Map(
  PROJECTS.map((project): [string, Card] => [
    project.slug,
    {
      key: project.slug,
      name: project.name,
      year: project.year,
      role: project.role,
      pitch: project.pitch,
      skills: project.skills,
      accent: THEMES[project.slug as ThemeKey].accent,
      story: { label: 'How I built it', href: `/work/${project.slug}` },
      links: project.actions.slice(0, 1),
      cover: project.slug as ThemeKey,
    },
  ]),
);

const page = (slug: string): Card => {
  const card = PAGES.get(slug);
  if (!card) throw new Error(`No project page for ${slug}`);
  return card;
};

const CARDS: Card[] = [
  UPDT,
  page('pong-baseball'),
  page('qard'),
  VALUATIONS,
  page('quote-search'),
  page('vini-run'),
  page('soothe'),
  page('receipt-reader'),
  page('xgenius'),
  page('voice-tutor'),
  page('robot'),
  ISLAND,
];

function isExternal(href: string): boolean {
  return href.startsWith('http');
}

function TextLink({ link, className }: { link: Link; className?: string }) {
  const opensNewTab = isExternal(link.href) || link.newTab || link.href.endsWith('.pdf');
  return (
    <a
      className={className}
      href={link.href}
      target={opensNewTab ? '_blank' : undefined}
      rel={opensNewTab ? 'noopener noreferrer' : undefined}
    >
      {link.label}
      {isExternal(link.href) || link.newTab ? <span aria-hidden="true"> ↗</span> : null}
    </a>
  );
}

export default function HomeRoute({ onPreloadWorld }: { onPreloadWorld?: () => void }) {
  return (
    <main className="hm-page">
      <div className="hm-hero">
        <div className="hm-shell">
          <header className="hm-top">
            <span className="hm-name">Parthiv Farazi</span>
            <nav aria-label="Contact">
              {CONTACT.map((link) => (
                <TextLink key={link.label} link={link} />
              ))}
            </nav>
          </header>

          <section className="hm-intro">
            <h1>Parthiv Farazi</h1>
            <p>
              I study computer science at Georgia Tech and build products where sports, data and design meet. Each
              project below opens a page on what I built, the hard part and what I learned. Several of them you can
              try right here.
            </p>
          </section>
        </div>
        <IslandScene />
      </div>

      <div className="hm-body">
      <div className="hm-shell">
        <section aria-labelledby="hm-projects-title">
          <h2 id="hm-projects-title">Projects</h2>
          <div className="hm-cards">
            {CARDS.map((card) => {
              const preloadWorld = card.story.href === '/explore' ? onPreloadWorld : undefined;
              return (
                <article key={card.key} className="hm-card">
                  <a
                    className="hm-card-image"
                    href={card.story.href}
                    onMouseEnter={preloadWorld}
                    onFocus={preloadWorld}
                    aria-label={`${card.story.label}: ${card.name}`}
                  >
                    <Cover kind={card.cover} />
                  </a>
                  <h3>
                    {card.name} <span>{card.year}</span>
                  </h3>
                  <p className="hm-card-role" style={{ color: card.accent }}>
                    {card.role}
                  </p>
                  <p>{card.pitch}</p>
                  <ul className="hm-skills" aria-label="Skills">
                    {card.skills.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                  <div className="hm-card-links">
                    <TextLink link={card.story} className="hm-link hm-link-main" />
                    {card.links.map((link) => (
                      <TextLink key={link.label} link={link} className="hm-link" />
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="hm-about" aria-labelledby="hm-about-title">
          <img src="/quick-view/self-portrait.webp" alt="Parthiv Farazi at Bobby Dodd Stadium" loading="lazy" decoding="async" />
          <div>
            <h2 id="hm-about-title">About me</h2>
            <p>
              I was born in Bangladesh, grew up in Malaysia and now live in Atlanta. I graduate from Georgia Tech with a
              degree in computer science in December 2026.
            </p>
            <nav aria-label="Contact links">
              {CONTACT.map((link) => (
                <TextLink key={link.label} link={link} className="hm-link" />
              ))}
            </nav>
          </div>
        </section>
      </div>

      <footer className="hm-foot">
        <p>Thanks for visiting.</p>
        <IslandFooter />
      </footer>
      </div>
    </main>
  );
}
