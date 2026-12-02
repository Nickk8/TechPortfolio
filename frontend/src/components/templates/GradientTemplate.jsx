import Icon from '../Icon';
import { CoverImg, RelatedList, rv, splitTitle, titleSize, mailHref, shortUrl } from './shared';

export default function GradientTemplate({ data: d, full }) {
  const { head, tail } = splitTitle(d.title);

  return (
    <div className="tpl tpl-gradient" data-size={titleSize(d.title)}>
      <div className="gr-orbs" aria-hidden="true"><i /><i /><i /><i /></div>

      <header className="gr-nav">
        <span className="gr-burger" aria-hidden="true"><i /><i /></span>
        <nav aria-label="Seções do portfólio">
          <a href="#gr-sobre">sobre</a>
          <a href="#gr-skills">habilidades</a>
          <a href="#gr-contato">contato</a>
        </nav>
        <span className="gr-pill">{d.category}</span>
      </header>

      <section className="gr-hero">
        <div className="gr-hero-copy">
          <span className="gr-num" {...rv(full, 0)}>01</span>
          <h1 className="gr-title" {...rv(full, 1)}>
            <span className="gr-bold"><b>{tail}</b></span>
            {head && <span className="gr-thin">{head}</span>}
          </h1>
          <span className="gr-line" aria-hidden="true" />
          {d.subtitle && <p className="gr-sub" {...rv(full, 2)}>{d.subtitle}</p>}
          <div className="gr-author" {...rv(full, 3)}>
            <span className="gr-avatar">{d.author.initials}</span>
            <span><strong>{d.author.name}</strong><small>{d.institution || d.type || d.category}</small></span>
          </div>
        </div>

        <div className="gr-stack" {...rv(full, 2)}>
          <figure className="gr-card gr-card--cover glass"><CoverImg src={d.thumb} category={d.category} /></figure>
          <div className="gr-card gr-card--stats glass">
            <span><Icon name="heart" size={16} /> <b>{d.likes}</b> curtidas</span>
            <span><Icon name="eye" size={16} /> <b>{d.views}</b> acessos</span>
          </div>
          {d.skills.length > 0 && (
            <div className="gr-card gr-card--skills glass">
              {d.skills.slice(0, 3).map(s => <span key={s}>{s}</span>)}
            </div>
          )}
        </div>
      </section>

      {d.paragraphs.length > 0 && (
        <section className="gr-about" id="gr-sobre">
          <div className="gr-panel glass" {...rv(full)}>
            <span className="gr-label">sobre o projeto</span>
            <div>{d.paragraphs.map((p, i) => <p key={i} className={i === 0 ? 'gr-lead' : ''}>{p}</p>)}</div>
          </div>
        </section>
      )}

      {d.skills.length > 0 && (
        <section className="gr-skills" id="gr-skills">
          <span className="gr-label" {...rv(full)}>habilidades & tecnologias</span>
          <ul>
            {d.skills.map((s, i) => <li key={s} {...rv(full, i % 6)} className={`gr-skill k${i % 4}`}>{s}</li>)}
          </ul>
        </section>
      )}

      {(d.facts.length > 0 || d.education.length > 0) && (
        <section className="gr-bento">
          {[...d.facts, ...d.education.filter(e => !d.facts.some(f => f.value === e.value))].map((f, i) => (
            <div key={f.label + f.value} className={`gr-tile glass t${i % 3}`} {...rv(full, i % 5)}>
              <small>{f.label}</small>
              <strong>{f.value}</strong>
            </div>
          ))}
        </section>
      )}

      {d.related.length > 0 && (
        <section className="gr-related">
          <span className="gr-label" {...rv(full)}>mais trabalhos</span>
          <RelatedList items={d.related} className="tpl-rel-list gr-rel" />
        </section>
      )}

      <section className="gr-contact" id="gr-contato">
        <div className="gr-cta glass" {...rv(full)}>
          <h2>Gostou do que viu?</h2>
          <p>{d.author.email ? 'Vamos conversar sobre o próximo projeto.' : `Este portfólio foi criado por ${d.author.name}.`}</p>
          {d.author.email && <a className="gr-btn" href={mailHref(d.author.email)}>{d.author.email} <Icon name="arrowUpRight" size={16} /></a>}
        </div>
      </section>

      <footer className="gr-footer">
        <span>{d.author.name} · {d.year || new Date().getFullYear()}</span>
        <span>{shortUrl(d.url)}</span>
      </footer>
    </div>
  );
}
