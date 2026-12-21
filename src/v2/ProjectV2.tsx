import { PROJECTS, findProject } from '@/work/projects';
import { THEMES, type ThemeKey } from '@/work/themes';
import { Mark } from './board/Emblem';
import { V2 } from './content';
import { VISUALS } from './diagrams';
import { SignOff } from './SignOff';
import { useReveal } from './useReveal';
import { useRunOnHover } from './board/useRunOnHover';
import './v2.css';
import './board/board.css';

/** One project's page in version B: plain paper, real pictures, a heading written for each part. */
export function ProjectV2({ slug }: { slug: string | undefined }) {
  const project = findProject(slug);
  useReveal();
  useRunOnHover();

  if (!project) {
    return (
      <main className="v2 is-board">
        <div className="v2-shell v2-page">
          <a className="v2-back" href="/">
            <span aria-hidden="true">←</span> All work
          </a>
          <h1>That project page does not exist</h1>
        </div>
      </main>
    );
  }

  const override = V2[project.slug];
  const visuals = VISUALS[project.slug];
  const accent = THEMES[project.slug as ThemeKey].accent;
  const sections = override?.dropClosing ? project.sections.slice(0, -1) : project.sections;
  const index = PROJECTS.indexOf(project);
  const next = PROJECTS[(index + 1) % PROJECTS.length];

  return (
    <main className="v2 is-board">
      <div className="v2-shell v2-page" id="top" style={{ ['--row-accent' as string]: accent }}>
        <a className="v2-back" href="/">
          <span aria-hidden="true">←</span> All work
        </a>
        <header className="v2-page-head">
          <div className="bd-head-row">
            <h1 className={project.slug === 'vini-run' ? 'is-pixel' : undefined}>{project.name}</h1>
            <span className="bd-crest">
              <Mark slug={project.slug} />
            </span>
          </div>
          <p className="v2-meta">
            {project.role}, {project.year}
          </p>
          <p className="v2-lede">{project.lede}</p>
          <p className="v2-built">Skills: {project.skills.join(', ')}.</p>
          {project.actions.length > 0 ? (
            <p className="v2-actions">
              {project.actions.map((link, k) => {
                const external = link.href.startsWith('http') || link.newTab;
                return (
                  <a
                    key={link.label}
                    className={k === 0 ? 'v2-button' : 'v2-button is-quiet'}
                    href={link.href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                  >
                    {link.label}
                    {external ? <span aria-hidden="true"> ↗</span> : null}
                  </a>
                );
              })}
            </p>
          ) : null}
          {visuals?.figures ? (
            <dl className="pj-figures" data-count={visuals.figures.length}>
              {visuals.figures.map((figure) => (
                <div key={figure.small}>
                  <dt>{figure.big}</dt>
                  <dd>{figure.small}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </header>

        {sections.map((section, k) => {
          const isLast = k === sections.length - 1;
          const kept = visuals?.keep?.[k];
          // Paragraphs a diagram or a figure now carries are left out.
          const body =
            isLast && override?.closing ? override.closing : kept ? section.body.filter((_, at) => kept.includes(at)) : section.body;
          const extra = override?.extraImage?.section === k ? override.extraImage : undefined;
          // Where the diagram sits among the paragraphs. By default it follows them.
          const place = visuals?.place?.[k] ?? body.length;
          return (
            <section key={section.heading} className="v2-part">
              <h2>{override?.headings[k] ?? section.heading}</h2>
              {body.slice(0, place).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {visuals?.diagrams?.[k] ?? null}
              {body.slice(place).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {extra ? (
                <figure className="v2-figure v2-reveal">
                  <img src={extra.src} alt={extra.alt} loading="lazy" decoding="async" />
                  <figcaption>{extra.caption}</figcaption>
                </figure>
              ) : null}
              {section.images ? (
                <div
                  className={`v2-figures v2-reveal${section.images.every((image) => image.tall) ? ' is-tall' : ''}`}
                  data-count={section.images.length}
                >
                  {section.images.map((image) => (
                    <figure key={image.src}>
                      <img className={image.pixelated ? 'is-pixelated' : undefined} src={image.src} alt={image.alt} loading="lazy" decoding="async" />
                      {image.caption ? <figcaption>{image.caption}</figcaption> : null}
                    </figure>
                  ))}
                </div>
              ) : null}
            </section>
          );
        })}

        <nav className="v2-next" aria-label="More work">
          <a href="/">All work</a>
          <a href={`/work/${next.slug}`}>
            Next: {next.name} <span aria-hidden="true">→</span>
          </a>
        </nav>
      </div>
      <SignOff />
    </main>
  );
}
