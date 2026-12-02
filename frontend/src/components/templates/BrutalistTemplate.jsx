import { CoverImg, RelatedList, rv, titleSize, mailHref, shortUrl } from './shared';

export default function BrutalistTemplate({ data: d, full }) {
  const rows = [...d.facts, ...d.education.filter(e => !d.facts.some(f => f.value === e.value))];
  const strip = Array.from({ length: 8 }, () => d.title.toUpperCase());
  return (
    <div className="tpl tpl-brutalist" data-size={titleSize(d.title)}>
      <div className="br-strip" aria-hidden="true">
        <div className="br-strip-track">
          {[...strip, ...strip].map((t, i) => <span key={i}>{t} ✺</span>)}
        </div>
      </div>

      <header className="br-nav">
        <strong>{d.author.name}</strong>
        <nav aria-label="Seções do portfólio">
          <a href="#br-sobre">Sobre</a>
          <a href="#br-skills">Skills</a>
          <a href="#br-contato">Contato</a>
        </nav>
      </header>

      <section className="br-hero">
        <span className="br-sticker br-sticker--cat" aria-hidden="true">{d.category}</span>
        {d.year && <span className="br-sticker br-sticker--year" aria-hidden="true">{d.year}</span>}
        <h1 className="br-title" {...rv(full, 0)}>{d.title}</h1>
        <div className="br-hero-row">
          {d.subtitle && <p className="br-sub" {...rv(full, 1)}>{d.subtitle}</p>}
          <figure className="br-figure" {...rv(full, 2)}>
            <CoverImg src={d.thumb} category={d.category} />
            <figcaption>{d.type || d.category} — {d.author.name}</figcaption>
          </figure>
        </div>
      </section>

      {d.paragraphs.length > 0 && (
        <section className="br-about" id="br-sobre">
          <h2 className="br-h" {...rv(full)}>Sobre</h2>
          <div className="br-box" {...rv(full, 1)}>
            {d.paragraphs.map((p, i) => <p key={i} className={i === 0 ? 'br-lead' : ''}>{p}</p>)}
          </div>
        </section>
      )}

      {d.skills.length > 0 && (
        <section className="br-skills" id="br-skills">
          <h2 className="br-h" {...rv(full)}>Skills</h2>
          <ul>
            {d.skills.map((s, i) => <li key={s} className={`b${i % 4}`} {...rv(full, i % 5)}>{s}</li>)}
          </ul>
        </section>
      )}

      {rows.length > 0 && (
        <section className="br-info">
          <h2 className="br-h" {...rv(full)}>Dados</h2>
          <dl className="br-table" {...rv(full, 1)}>
            {rows.map(r => <div key={r.label + r.value}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}
          </dl>
        </section>
      )}

      {d.related.length > 0 && (
        <section className="br-related">
          <h2 className="br-h" {...rv(full)}>Mais</h2>
          <RelatedList items={d.related} className="tpl-rel-list br-rel" />
        </section>
      )}

      <section className="br-contact" id="br-contato">
        <h2 className="br-contact-title" {...rv(full)}>FALE<br />COMIGO</h2>
        <div className="br-contact-side" {...rv(full, 1)}>
          {d.author.email
            ? <a href={mailHref(d.author.email)}>{d.author.email}</a>
            : <span>{d.author.handle || d.author.name}</span>}
          <small>{d.likes} curtidas · {d.views} acessos</small>
        </div>
      </section>

      <footer className="br-footer">
        <span>© {d.year || new Date().getFullYear()} {d.author.name}</span>
        <span>{shortUrl(d.url)}</span>
        <span>TECHPORTFOLIO</span>
      </footer>
    </div>
  );
}
