import { useState, useEffect } from 'react';
import { useNavigate, Link } from '../router';
import { useAuth } from '../context/AuthContext';
import PortfolioCard from '../components/PortfolioCard';
import Icon from '../components/Icon';
import { Orbs } from '../components/Art';
import { fetchPortfolios, fetchMyPortfolios } from '../services/api';
import { TEMPLATES, categoryMeta } from '../lib/portfolioModel';

// Pontos de partida por área (mantém os parâmetros usados pelo assistente de criação).
const AREAS = [
  {
    id: 'tech', icon: 'code', title: 'Tecnologia & Cloud', category: 'Tecnologia', type: 'Projeto', thumb: '/p1.svg',
    desc: 'Sistemas, sites, APIs e apps — para desenvolvedores, DevOps e makers.', badge: 'Mais popular',
  },
  {
    id: 'ai', icon: 'flask', title: 'Pesquisa & Ciência', category: 'Pesquisa acadêmica', type: 'Pesquisa', thumb: '/p2.svg',
    desc: 'Artigos, TCC, experimentos e visualização de dados.', badge: 'Acadêmico',
  },
  {
    id: 'design', icon: 'palette', title: 'Design & Criação', category: 'Design', type: 'Apresentação', thumb: '/p3.svg',
    desc: 'Interfaces, identidade visual, ilustração e protótipos.', badge: 'Criativo',
  },
  {
    id: 'innovation', icon: 'rocket', title: 'Inovação & Startups', category: 'Inovação', type: 'Projeto', thumb: '/p4.svg',
    desc: 'Produtos digitais, pitch e projetos de impacto social.', badge: 'Impacto',
  },
];

const STEPS = [
  { title: 'Dê um nome ao projeto', text: 'Use a barra rápida do início para capturar o título e o objetivo do seu portfólio.' },
  { title: 'Escolha o visual', text: 'Compare seis templates com identidades diferentes — já preenchidos com os seus dados.' },
  { title: 'Adicione suas conquistas', text: 'Preencha habilidades, instituição e descrição com o assistente passo a passo.' },
  { title: 'Publique e compartilhe', text: 'Gere um link oficial e um PDF para colocar no currículo, LinkedIn e WhatsApp.' },
];

const FAQ = [
  { q: 'Como funciona a criação do portfólio?', a: 'Você digita o nome do portfólio na barra inicial e o assistente guia você em 4 passos: categoria, conteúdo, template e capa — com pré-visualização em tempo real antes de publicar.' },
  { q: 'Preciso saber programar para criar um portfólio?', a: 'Não. O sistema organiza suas informações e monta automaticamente uma página profissional pronta para compartilhar.' },
  { q: 'Posso usar imagens personalizadas no meu portfólio?', a: 'Sim. Você pode escolher uma das capas do TechPortfolio ou enviar uma foto do seu próprio projeto.' },
  { q: 'Como funciona o link público do portfólio?', a: 'Assim que você publica, um link único é gerado. Qualquer pessoa com o link pode visualizar suas conquistas sem criar conta.' },
  { q: 'Posso salvar meu portfólio em PDF?', a: 'Sim. Na página pública há o botão "Salvar em PDF", que gera um arquivo pronto para anexar em processos seletivos.' },
];

function InicioPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [quickTitle, setQuickTitle] = useState('');
  const [all, setAll] = useState([]);
  const [mine, setMine] = useState([]);
  const [loading, setLoading] = useState(true);
  const firstName = user?.nome ? user.nome.split(' ')[0] : 'por aqui';

  useEffect(() => {
    let current = true;
    fetchPortfolios().then(list => {
      if (!current) return;
      setAll(list || []);
      setMine(fetchMyPortfolios(user));
      setLoading(false);
    }).catch(() => current && setLoading(false));
    return () => { current = false; };
  }, [user]);

  // Âncora #faq (links do rodapé/sidebar)
  useEffect(() => {
    if (window.location.hash === '#faq') {
      setTimeout(() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
    }
  }, []);

  function handleQuickStart(e) {
    e.preventDefault();
    const titleParam = quickTitle.trim() ? `?title=${encodeURIComponent(quickTitle.trim())}` : '';
    navigate(`/criar${titleParam}`);
  }

  function handleSelectTemplate(tmpl) {
    const params = new URLSearchParams({
      title: tmpl.title,
      category: tmpl.category,
      type: tmpl.type,
      thumb: tmpl.thumb,
    });
    navigate(`/criar?${params.toString()}`);
  }

  const stackCovers = (mine.length ? mine : all).slice(0, 4);
  const totalLikes = all.reduce((sum, p) => sum + (Number(p.likes) || 0), 0);
  const totalViews = all.reduce((sum, p) => sum + (Number(p.views) || 0), 0);
  const recents = mine.slice(0, 3);

  return (
    <div className="page-container">
      {/* ── Hero ── */}
      <section className="hero">
        <Orbs variant="aurora" className="hero-orbs" />
        <div className="hero-copy">
          <p className="eyebrow anim-up" style={{ '--i': 0 }}>Seu painel · TechPortfolio</p>
          <h1 className="display hero-title anim-up" style={{ '--i': 1 }}>
            <span className="light">Olá,</span> <span className="bold grad-text">{firstName}.</span>
            <br />
            <em>O que vamos publicar hoje?</em>
          </h1>
          <p className="hero-lead anim-up" style={{ '--i': 2 }}>
            Dê o primeiro passo: escreva o nome do seu projeto e deixe o assistente montar o resto.
          </p>

          <form className="quick-start anim-up" style={{ '--i': 3 }} onSubmit={handleQuickStart}>
            <label htmlFor="quick-title" className="sr-only">Título do portfólio</label>
            <input
              id="quick-title"
              type="text"
              className="quick-input"
              placeholder="Ex.: Meu sistema de gestão escolar"
              value={quickTitle}
              onChange={e => setQuickTitle(e.target.value)}
            />
            <button type="submit" id="btn-quick-start" className="btn btn--sun btn--lg">
              Começar <Icon name="arrowRight" size={18} className="btn-arrow" />
            </button>
          </form>

          <div className="hero-links anim-up" style={{ '--i': 4 }}>
            <Link to="/portfolios" className="text-link text-link--light">Explorar a galeria <Icon name="arrowUpRight" size={15} /></Link>
            <Link to="/usuario" className="text-link text-link--light">Ver meu perfil <Icon name="arrowUpRight" size={15} /></Link>
          </div>
        </div>

        <div className="hero-stack" aria-hidden="true">
          {loading
            ? [0, 1, 2].map(i => <div key={i} className={`stack-card stack-card--${i} skeleton`} />)
            : stackCovers.map((p, i) => (
              <figure key={p.id} className={`stack-card stack-card--${i}`} style={{ '--i': i }}>
                <img src={p.thumb || categoryMeta(p.category).cover} alt="" loading="lazy" />
                <figcaption>{p.title}</figcaption>
              </figure>
            ))}
          <span className="stack-sticker">2026</span>
        </div>
      </section>

      {/* ── Números reais ── */}
      <section className="stats-strip" aria-label="Números da plataforma">
        {[
          { v: all.length, l: 'portfólios na galeria' },
          { v: mine.length, l: 'criados por você' },
          { v: totalLikes, l: 'curtidas' },
          { v: totalViews, l: 'visualizações' },
        ].map((s, i) => (
          <div key={s.l} className="stat-block anim-up" style={{ '--i': i }}>
            <strong>{loading ? '–' : s.v}</strong>
            <span>{s.l}</span>
          </div>
        ))}
      </section>

      {/* ── Comece por uma área (bento) ── */}
      <section className="block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Comece rápido</p>
            <h2 className="display section-title"><span className="light">Escolha</span> <em>sua área</em></h2>
          </div>
          <p className="section-sub">Cada ponto de partida já traz categoria, formato e capa sugeridos.</p>
        </div>

        <div className="bento">
          {AREAS.map((a, i) => (
            <button
              key={a.id}
              type="button"
              className={`area-card area-card--${a.id} anim-up`}
              style={{ '--i': i, '--img': `url(${a.thumb})` }}
              onClick={() => handleSelectTemplate(a)}
            >
              <span className="area-badge">{a.badge}</span>
              <span className="area-icon"><Icon name={a.icon} size={22} /></span>
              <span className="area-body">
                <strong>{a.title}</strong>
                <small>{a.desc}</small>
              </span>
              <span className="area-cta">Usar este ponto de partida <Icon name="arrowRight" size={16} className="btn-arrow" /></span>
            </button>
          ))}
        </div>
      </section>

      {/* ── Seus portfólios ── */}
      {recents.length > 0 && (
        <section className="block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Continue de onde parou</p>
              <h2 className="display section-title"><span className="light">Seus</span> <em>portfólios</em></h2>
            </div>
            <Link to="/usuario" className="text-link text-link--light">Ver perfil <Icon name="arrowRight" size={15} /></Link>
          </div>
          <div className="portfolio-grid">
            {recents.map((p, i) => <PortfolioCard key={p.id} portfolio={p} index={i} />)}
          </div>
        </section>
      )}

      {/* ── Templates ── */}
      <section className="block">
        <div className="section-head">
          <div>
            <p className="eyebrow">6 identidades visuais</p>
            <h2 className="display section-title"><span className="light">Templates com</span> <em>personalidade</em></h2>
          </div>
          <p className="section-sub">Nada de trocar só a cor: estrutura, tipografia e composição mudam em cada modelo.</p>
        </div>
        <ul className="tpl-showcase">
          {TEMPLATES.map((t, i) => (
            <li key={t.id} className="anim-up" style={{ '--i': i }}>
              <Link to={`/criar?template=${t.id}`} className={`tpl-spec tpl-spec--${t.id}`}>
                <span className="tpl-spec-top">
                  <span className="tpl-spec-tag">{t.tag}</span>
                  <span className="tpl-spec-dots">{t.palette.map(c => <i key={c} style={{ background: c }} />)}</span>
                </span>
                <span className="tpl-spec-sample">Aa</span>
                <span className="tpl-spec-name">{t.name}</span>
                <span className="tpl-spec-desc">{t.ideal}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Como funciona ── */}
      <section className="block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Passo a passo</p>
            <h2 className="display section-title"><span className="light">Como</span> <em>funciona</em></h2>
          </div>
        </div>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="step anim-up" style={{ '--i': i }}>
              <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── FAQ ── */}
      <section className="block" id="faq">
        <div className="section-head">
          <div>
            <p className="eyebrow">Dúvidas</p>
            <h2 className="display section-title"><span className="light">Perguntas</span> <em>frequentes</em></h2>
          </div>
        </div>
        <div className="faq">
          {FAQ.map(item => (
            <details key={item.q} className="faq-item">
              <summary>
                <span>{item.q}</span>
                <span className="faq-plus" aria-hidden="true"><Icon name="plus" size={18} stroke={2.2} /></span>
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

export default InicioPage;
