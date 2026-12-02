import { CoverImg, RelatedList, rv, titleSize, mailHref, shortUrl } from './shared';

export default function MinimalTemplate({ data: d, full }) {
  const rows = [...d.facts, ...d.education.filter(e => !d.facts.some(f => f.value === e.value))];
  return (
    <div className="tpl tpl-minimal" data-size={titleSize(d.title)}>
      <header className="mn-head">
        <span>Portfólio{d.year ? ` — ${d.year}` : ''}</span>
        <span className="mn-head-name">{d.author.name}</span>
        <nav aria-label="Seções do portfólio">
          <a href="#mn-sobre">Sobre</a>
          <a href="#mn-competencias">Competências</a>
          <a href="#mn-contato">Contato</a>
        </nav>
      </header>

      <section className="mn-hero">
        <div className="mn-hero-main">
          <p className="mn-cat" {...rv(full, 0)}>{d.category}{d.type ? ` / ${d.type}` : ''}</p>
          <h1 className="mn-title" {...rv(full, 1)}>{d.title}</h1>
          {d.subtitle && <p className="mn-sub" {...rv(full, 2)}>{d.subtitle}</p>}
        </div>
        <dl className="mn-side" {...rv(full, 3)}>
          <div><dt>Autor</dt><dd>{d.author.name}</dd></div>
          {d.institution && <div><dt>Instituição</dt><dd>{d.institution}</dd></div>}
          {d.year && <div><dt>Ano</dt><dd>{d.year}</dd></div>}
          {d.createdAt && <div><dt>Publicado em</dt><dd>{d.createdAt}</dd></div>}
        </dl>
      </section>

      <figure className="mn-figure" {...rv(full, 1)}>
        <CoverImg src={d.thumb} category={d.category} />
        <figcaption>Fig. 1 — {d.title}</figcaption>
      </figure>

      {d.paragraphs.length > 0 && (
        <section className="mn-about" id="mn-sobre">
          <h2 className="mn-h" {...rv(full)}>Sobre</h2>
          <div className="mn-text" {...rv(full, 1)}>
            {d.paragraphs.map((p, i) => <p key={i} className={i === 0 ? 'mn-lead' : ''}>{p}</p>)}
          </div>
        </section>
      )}

      {d.skills.length > 0 && (
        <section className="mn-skills" id="mn-competencias">
          <h2 className="mn-h" {...rv(full)}>Competências</h2>
          <ul className="mn-skill-list" {...rv(full, 1)}>
            {d.skills.map(s => <li key={s}>{s}</li>)}
          </ul>
        </section>
      )}

      {rows.length > 0 && (
        <section className="mn-info">
          <h2 className="mn-h" {...rv(full)}>Trajetória</h2>
          <dl className="mn-table" {...rv(full, 1)}>
            {rows.map(r => (
              <div key={r.label + r.value}><dt>{r.label}</dt><dd>{r.value}</dd></div>
            ))}
          </dl>
        </section>
      )}

      {d.related.length > 0 && (
        <section className="mn-related">
          <h2 className="mn-h" {...rv(full)}>Outros trabalhos</h2>
          <RelatedList items={d.related} className="tpl-rel-list mn-rel" />
        </section>
      )}

      <section className="mn-contact" id="mn-contato">
        <h2 className="mn-h" {...rv(full)}>Contato</h2>
        <div {...rv(full, 1)}>
          <p className="mn-contact-line">
            {d.author.email
              ? <a href={mailHref(d.author.email)}>{d.author.email}</a>
              : <span>{d.author.name}{d.author.handle ? ` · ${d.author.handle}` : ''}</span>}
          </p>
          <p className="mn-contact-sub">{d.likes} curtidas · {d.views} acessos</p>
        </div>
      </section>

      <footer className="mn-footer">
        <span>© {d.year || new Date().getFullYear()} {d.author.name}</span>
        <span>{shortUrl(d.url)}</span>
      </footer>
    </div>
  );
}
