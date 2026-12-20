import '../demos/vision/vision.css';
import './work.css';
import { Backdrop } from './Backdrop';
import { PROJECTS, findProject, type WorkImage, type WorkLink } from './projects';
import { THEMES, themeStyle, type ThemeKey } from './themes';

function isExternal(href: string): boolean {
  return href.startsWith('http');
}

function ActionLink({ link, primary }: { link: WorkLink; primary: boolean }) {
  const opensNewTab = isExternal(link.href) || link.newTab;
  return (
    <a
      className={primary ? 'vr-btn vr-btn-primary' : 'vr-btn'}
      href={link.href}
      target={opensNewTab ? '_blank' : undefined}
      rel={opensNewTab ? 'noopener noreferrer' : undefined}
    >
      {link.label}
      {opensNewTab ? (
        <>
          <span aria-hidden="true"> ↗</span>
          <span className="vr-sr"> (opens in a new tab)</span>
        </>
      ) : null}
    </a>
  );
}

function Figures({ images }: { images: WorkImage[] }) {
  const tall = images.every((image) => image.tall);
  return (
    <div className={tall ? 'wk-figures is-tall' : 'wk-figures'} data-count={images.length}>
      {images.map((image) => (
        <figure key={image.src}>
          <img
            className={image.pixelated ? 'is-pixelated' : undefined}
            src={image.src}
            alt={image.alt}
            loading="lazy"
            decoding="async"
          />
          {image.caption ? <figcaption>{image.caption}</figcaption> : null}
        </figure>
      ))}
    </div>
  );
}

/** One project's own page: what it was, what I built, the hard part and what I learned. */
export function ProjectPage({ slug }: { slug: string | undefined }) {
  const project = findProject(slug);

  if (!project) {
    return (
      <main className="vr-page">
        <div className="vr-shell wk-shell">
          <header className="vr-header">
            <a className="vr-back" href="/">
              <span aria-hidden="true">←</span> Back to portfolio
            </a>
            <h1>That project page does not exist</h1>
            <p className="vr-lede">Every project is listed on the home page.</p>
          </header>
        </div>
      </main>
    );
  }

  const index = PROJECTS.indexOf(project);
  const next = PROJECTS[(index + 1) % PROJECTS.length];
  const theme = THEMES[project.slug as ThemeKey];

  return (
    <main className="vr-page wk-page" style={themeStyle(theme)}>
      <Backdrop motif={theme.motif} />
      <div className="vr-shell wk-shell">
        <header className="vr-header">
          <a className="vr-back" href="/">
            <span aria-hidden="true">←</span> Back to portfolio
          </a>
          <h1 className={project.slug === 'vini-run' ? 'is-pixel' : undefined}>{project.name}</h1>
          <p className="wk-meta">
            {project.role}, {project.year}
          </p>
          <p className="vr-lede">{project.lede}</p>
          {project.actions.length > 0 ? (
            <div className="wk-actions">
              {project.actions.map((link, k) => (
                <ActionLink key={link.label} link={link} primary={k === 0} />
              ))}
            </div>
          ) : null}
        </header>

        {project.sections.map((section) => (
          <section key={section.heading} className="wk-part">
            <h2>{section.heading}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.images ? <Figures images={section.images} /> : null}
          </section>
        ))}

        <section className="wk-part wk-skills">
          <h2>Skills this used</h2>
          <ul>
            {project.skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        </section>

        <nav className="wk-next" aria-label="More projects">
          <a href="/">All projects</a>
          <a href={`/work/${next.slug}`}>
            Next: {next.name} <span aria-hidden="true">→</span>
          </a>
        </nav>
      </div>
    </main>
  );
}
