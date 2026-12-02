import Icon from '../Icon';
import { CoverImg, RelatedList, rv, titleSize, mailHref, shortUrl } from './shared';

export default function TechTemplate({ data: d, full }) {
  const meta = [
    ['autor', d.author.name],
    ['categoria', d.category],
    d.type && ['formato', d.type],
    d.institution && ['instituicao', d.institution],
    d.year && ['ano', d.year],
  ].filter(Boolean);

  return (
    <div className="tpl tpl-tech" data-size={titleSize(d.title)}>
      <div className="tc-grid" aria-hidden="true" />

      <div className="tc-status">
        <span><i className="tc-dot" /> online</span>
        <span className="tc-path">{shortUrl(d.url) || `techportfolio/${d.id || 'novo'}`}</span>
        <span>v1.0 · {d.year || new Date().getFullYear()}</span>
      </div>

      <header className="tc-nav">
        <span className="tc-logo">&lt;{d.author.initials}/&gt;</span>
        <nav aria-label="Seções do portfólio">
          <a href="#tc-readme">readme</a>
          <a href="#tc-stack">stack</a>
          <a href="#tc-log">log</a>
          <a href="#tc-contato">contato</a>
        </nav>
      </header>

      <section className="tc-hero">
        <div className="tc-hero-copy">
          <p className="tc-prompt" {...rv(full, 0)}>&gt; {d.category.toLowerCase()}<span className="tc-cursor" /></p>
          <h1 className="tc-title" {...rv(full, 1)}>{d.title}</h1>
          {d.subtitle && <p className="tc-sub" {...rv(full, 2)}>{d.subtitle}</p>}
          <div className="tc-cta" {...rv(full, 3)}>
            <a href="#tc-readme" className="tc-btn tc-btn--solid">ver projeto <Icon name="arrowRight" size={16} /></a>
            <a href="#tc-contato" className="tc-btn">contato</a>
          </div>
        </div>

        <div className="tc-hero-media" {...rv(full, 2)}>
          <span className="tc-corner tl" /><span className="tc-corner tr" /><span className="tc-corner bl" /><span className="tc-corner br" />
          <CoverImg src={d.thumb} category={d.category} />
          <span className="tc-tag">fig.01</span>
        </div>
      </section>

      <section className="tc-stats" {...rv(full)}>
        <div><strong>{String(d.skills.length).padStart(2, '0')}</strong><span>tecnologias</span></div>
        <div><strong>{d.likes}</strong><span>curtidas</span></div>
        <div><strong>{d.views}</strong><span>acessos</span></div>
        <div><strong>{d.year || '—'}</strong><span>ano</span></div>
      </section>

      <section className="tc-readme" id="tc-readme">
        <div className="tc-window" {...rv(full)}>
          <div className="tc-window-bar"><i /><i /><i /><span>README.md</span></div>
          <div className="tc-window-body">
            {d.paragraphs.length > 0 && (
              <>
                <h2># sobre</h2>
                {d.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
              </>
            )}
            <h2># metadados</h2>
            <dl className="tc-meta">
              {meta.map(([k, v]) => <div key={k}><dt>{k}:</dt><dd>{v}</dd></div>)}
            </dl>
          </div>
        </div>

        {d.skills.length > 0 && (
          <div className="tc-stack" id="tc-stack">
            <h2 className="tc-h" {...rv(full)}>// stack</h2>
            <ul>
              {d.skills.map((s, i) => (
                <li key={s} {...rv(full, i % 6)}><em>{String(i + 1).padStart(2, '0')}</em>{s}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {d.education.length > 0 && (
        <section className="tc-log" id="tc-log">
          <h2 className="tc-h" {...rv(full)}>// formação</h2>
          <ol className="tc-timeline">
            {d.education.map((e, i) => (
              <li key={e.label + e.value} {...rv(full, i % 4)}>
                <span className="tc-node" />
                <small>{e.label}</small>
                <strong>{e.value}</strong>
              </li>
            ))}
          </ol>
        </section>
      )}

      {d.related.length > 0 && (
        <section className="tc-related">
          <h2 className="tc-h" {...rv(full)}>// outros projetos</h2>
          <RelatedList items={d.related} className="tpl-rel-list tc-rel" />
        </section>
      )}

      <section className="tc-contact" id="tc-contato">
        <div className="tc-contact-box" {...rv(full)}>
          <p className="tc-prompt">&gt; contact --open</p>
          <h2>{d.author.email ? 'Vamos construir algo juntos?' : `Criado por ${d.author.name}`}</h2>
          {d.author.email
            ? <a className="tc-btn tc-btn--solid" href={mailHref(d.author.email)}>{d.author.email}</a>
            : <span className="tc-muted">{d.author.handle || shortUrl(d.url)}</span>}
        </div>
      </section>

      <footer className="tc-footer">
        <span>// built with TechPortfolio</span>
        <span>{d.author.name}</span>
      </footer>
    </div>
  );
}
