import { CoverImg, RelatedList, rv, titleSize, mailHref, shortUrl, citationText } from './shared';

export default function AcademicTemplate({ data: d, full }) {
  const abstract = d.paragraphs[0] || d.subtitle;
  const body = d.paragraphs.slice(1);
  const rows = [...d.facts, ...d.education.filter(e => !d.facts.some(f => f.value === e.value))];
  let n = 0;
  const num = () => String(++n);

  return (
    <div className="tpl tpl-academic" data-size={titleSize(d.title)}>
      <header className="ac-head">
        <span className="ac-journal">TechPortfolio <i>·</i> {d.category}</span>
        <span>{d.institution || d.type || 'Trabalho acadêmico'}{d.year ? ` · ${d.year}` : ''}</span>
      </header>

      <section className="ac-title-block">
        <p className="ac-type" {...rv(full, 0)}>{d.type || 'Trabalho'}</p>
        <h1 className="ac-title" {...rv(full, 1)}>{d.title}</h1>
        {d.subtitle && d.subtitle !== abstract && <p className="ac-sub" {...rv(full, 2)}>{d.subtitle}</p>}
        <p className="ac-author" {...rv(full, 3)}>
          <strong>{d.author.name}</strong>
          {d.education.length > 0 && <span>{d.education.map(e => e.value).slice(0, 3).join(' · ')}</span>}
        </p>
      </section>

      <div className="ac-layout">
        <aside className="ac-toc" aria-label="Sumário">
          <p>Sumário</p>
          <ol>
            {abstract && <li><a href="#ac-resumo">Resumo</a></li>}
            {body.length > 0 && <li><a href="#ac-desenvolvimento">Desenvolvimento</a></li>}
            <li><a href="#ac-dados">Dados do trabalho</a></li>
            {d.skills.length > 0 && <li><a href="#ac-competencias">Competências</a></li>}
            {d.related.length > 0 && <li><a href="#ac-relacionados">Trabalhos relacionados</a></li>}
            <li><a href="#ac-contato">Contato e citação</a></li>
          </ol>
        </aside>

        <article className="ac-main">
          {abstract && (
            <section className="ac-abstract" id="ac-resumo" {...rv(full)}>
              <h2><span>{num()}.</span> Resumo</h2>
              <p>{abstract}</p>
              {d.skills.length > 0 && (
                <p className="ac-keywords"><strong>Palavras-chave:</strong> {d.skills.join('; ')}.</p>
              )}
            </section>
          )}

          <figure className="ac-figure" {...rv(full)}>
            <CoverImg src={d.thumb} category={d.category} />
            <figcaption><strong>Figura 1.</strong> {d.title}. Fonte: {d.author.name}{d.year ? `, ${d.year}` : ''}.</figcaption>
          </figure>

          {body.length > 0 && (
            <section id="ac-desenvolvimento" {...rv(full)}>
              <h2><span>{num()}.</span> Desenvolvimento</h2>
              {body.map((p, i) => <p key={i}>{p}</p>)}
            </section>
          )}

          <section id="ac-dados" {...rv(full)}>
            <h2><span>{num()}.</span> Dados do trabalho</h2>
            <table className="ac-table">
              <tbody>
                <tr><th scope="row">Autor(a)</th><td>{d.author.name}</td></tr>
                {rows.map(r => <tr key={r.label + r.value}><th scope="row">{r.label}</th><td>{r.value}</td></tr>)}
              </tbody>
            </table>
          </section>

          {d.skills.length > 0 && (
            <section id="ac-competencias" {...rv(full)}>
              <h2><span>{num()}.</span> Competências e tecnologias</h2>
              <ul className="ac-skills">
                {d.skills.map(s => <li key={s}>{s}</li>)}
              </ul>
            </section>
          )}

          {d.related.length > 0 && (
            <section id="ac-relacionados" {...rv(full)}>
              <h2><span>{num()}.</span> Trabalhos relacionados</h2>
              <RelatedList items={d.related} className="tpl-rel-list ac-rel" />
            </section>
          )}

          <section id="ac-contato" {...rv(full)}>
            <h2><span>{num()}.</span> Contato e citação</h2>
            {d.author.email && <p>Contato: <a href={mailHref(d.author.email)}>{d.author.email}</a></p>}
            <p className="ac-cite"><strong>Como citar:</strong> {citationText(d)}</p>
          </section>
        </article>
      </div>

      <footer className="ac-footer">
        <span>{shortUrl(d.url)}</span>
        <span>{d.likes} curtidas · {d.views} acessos</span>
      </footer>
    </div>
  );
}
