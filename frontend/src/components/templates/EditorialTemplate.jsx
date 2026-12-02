import { CoverImg, RelatedList, rv, splitTitle, titleSize, mailHref, shortUrl } from './shared';

export default function EditorialTemplate({ data: d, full }) {
  const { head, tail } = splitTitle(d.title);
  const lede = d.paragraphs[0] || d.subtitle;
  const rest = d.paragraphs.slice(1);
  const rows = [...d.facts, ...d.education.filter(e => !d.facts.some(f => f.value === e.value))];

  return (
    <div className="tpl tpl-editorial" data-size={titleSize(d.title)}>
      <div className="ed-grain" aria-hidden="true" />

      <header className="ed-nav">
        <span className="ed-brand">{d.author.name}</span>
        <nav aria-label="Seções do portfólio">
          <a href="#ed-sobre">sobre</a>
          <a href="#ed-habilidades">habilidades</a>
          {d.related.length > 0 && <a href="#ed-trabalhos">trabalhos</a>}
          <a href="#ed-contato">contato</a>
        </nav>
        <span className="ed-ring" aria-hidden="true" />
      </header>

      <section className="ed-hero">
        <div className="ed-hero-art" aria-hidden="true">
          <span className="ed-shape ed-shape--drop" />
          <span className="ed-shape ed-shape--sun" />
          <span className="ed-shape ed-shape--dot" />
          <div className="ed-arch"><CoverImg src={d.thumb} category={d.category} /></div>
          <svg className="ed-squiggle" viewBox="0 0 220 40" fill="none"><path d="M4 20q26-30 52 0t52 0 52 0 52 0" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg>
        </div>

        <div className="ed-hero-copy">
          <p className="ed-kicker" {...rv(full, 0)}>{d.category}{d.type ? ` · ${d.type}` : ''}{d.year ? ` · ${d.year}` : ''}</p>
          <h1 className="ed-title" {...rv(full, 1)}>
            {head && <span className="ed-serif">{head} </span>}
            <span className="ed-bold">{tail}</span>
          </h1>
          {d.subtitle && <p className="ed-sub" {...rv(full, 2)}>{d.subtitle}</p>}
        </div>

        <a className="ed-explore" href="#ed-sobre">explore <span aria-hidden="true">→</span></a>
      </section>

      {(lede || rest.length > 0) && (
        <section className="ed-about" id="ed-sobre">
          <p className="ed-label" {...rv(full)}>01 — sobre</p>
          <div className="ed-about-body">
            <p className="ed-lede" {...rv(full, 1)}>{lede}</p>
            {rest.length > 0 && (
              <div className="ed-cols" {...rv(full, 2)}>
                {rest.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            )}
          </div>
        </section>
      )}

      {d.skills.length > 0 && (
        <section className="ed-skills" id="ed-habilidades">
          <p className="ed-label" {...rv(full)}>02 — habilidades</p>
          <ul className="ed-skill-list">
            {d.skills.map((s, i) => (
              <li key={s} {...rv(full, i % 6)} className={`ed-skill c${i % 4}`}>
                <span>{s}</span><sup>{String(i + 1).padStart(2, '0')}</sup>
              </li>
            ))}
          </ul>
        </section>
      )}

      {rows.length > 0 && (
        <section className="ed-facts">
          <p className="ed-label" {...rv(full)}>03 — trajetória</p>
          <dl className="ed-rows">
            {rows.map((r, i) => (
              <div key={r.label + r.value} className="ed-row" {...rv(full, i % 5)}>
                <dt>{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {d.related.length > 0 && (
        <section className="ed-works" id="ed-trabalhos">
          <p className="ed-label" {...rv(full)}>04 — outros trabalhos</p>
          <RelatedList items={d.related} className="tpl-rel-list ed-rel" />
        </section>
      )}

      <section className="ed-contact" id="ed-contato">
        <p className="ed-label" {...rv(full)}>{d.related.length ? '05' : '04'} — contato</p>
        <h2 className="ed-contact-title" {...rv(full, 1)}>
          <span className="ed-serif">Vamos</span> <span className="ed-bold">conversar?</span>
        </h2>
        <div className="ed-contact-row" {...rv(full, 2)}>
          {d.author.email
            ? <a className="ed-mail" href={mailHref(d.author.email)}>{d.author.email}</a>
            : <span className="ed-mail ed-mail--muted">{d.author.name}{d.author.handle ? ` · ${d.author.handle}` : ''}</span>}
          <span className="ed-stats">{d.likes} curtidas · {d.views} acessos</span>
        </div>
      </section>

      <footer className="ed-footer">
        <span>{d.author.name} © {d.year || new Date().getFullYear()}</span>
        <span>{shortUrl(d.url)}</span>
        <span>feito com TechPortfolio</span>
      </footer>
    </div>
  );
}
