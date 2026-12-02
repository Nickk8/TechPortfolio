import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, Link } from '../router';
import { useAuth } from '../context/AuthContext';
import { createPortfolio } from '../services/api';
import { TEMPLATES, VALID_TEMPLATES, CATEGORY_META, DEFAULT_SKILLS, normalizePortfolio, getTemplate } from '../lib/portfolioModel';
import PortfolioRenderer from '../components/templates/PortfolioRenderer';
import ScaledPreview from '../components/templates/ScaledPreview';
import Icon from '../components/Icon';
import { Orbs } from '../components/Art';

const CATEGORIES = [
  { id: 'Tecnologia', title: 'Tecnologia & Desenvolvimento', icon: 'code', desc: 'Softwares, sites, APIs, aplicativos mobile e infraestrutura cloud.', defaultThumb: '/p1.svg', suggest: 'tech' },
  { id: 'Pesquisa acadêmica', title: 'Pesquisa & Ciência', icon: 'flask', desc: 'Artigos acadêmicos, monografias, TCC, dados e experimentos.', defaultThumb: '/p2.svg', suggest: 'academic' },
  { id: 'Design', title: 'Design UI/UX & Criação', icon: 'palette', desc: 'Interfaces, identidade visual, ilustração, branding e protótipos.', defaultThumb: '/p3.svg', suggest: 'gradient' },
  { id: 'Inovação', title: 'Inovação & Startups', icon: 'rocket', desc: 'Projetos empreendedores, novos modelos de negócio e impacto social.', defaultThumb: '/p4.svg', suggest: 'brutalist' },
];

const SKILL_SUGGESTIONS = [
  'React', 'JavaScript', 'Node.js', 'Python', 'UI/UX', 'Figma', 'TypeScript',
  'Banco de Dados', 'API REST', 'Machine Learning', 'Metodologia Ágil', 'Cloud / AWS',
  'Artigo Científico', 'TCC', 'Design Gráfico', 'Mobile App',
];

const COVERS = [
  { url: '/p1.svg', label: 'Tecnologia & Cloud' },
  { url: '/p2.svg', label: 'IA & Pesquisa' },
  { url: '/p3.svg', label: 'Design UI/UX' },
  { url: '/p4.svg', label: 'Inovação & Métricas' },
];

const STEPS = [
  { n: 1, label: 'Categoria' },
  { n: 2, label: 'Conteúdo' },
  { n: 3, label: 'Template' },
  { n: 4, label: 'Capa & Publicar' },
];

const MAX_UPLOAD_MB = 10;

// Reduz a imagem enviada e a converte em data URL (persiste no navegador e cabe no localStorage).
function fileToDataUrl(file, maxSide = 1400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.onload = () => {
      if (file.type === 'image/svg+xml') { resolve(reader.result); return; }
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo de imagem inválido.'));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function readParams() {
  if (typeof window === 'undefined') return {};
  const p = new URLSearchParams(window.location.search);
  return {
    title: p.get('title') || '',
    category: p.get('category') || '',
    type: p.get('type') || '',
    thumb: p.get('thumb') || '',
    template: p.get('template') || '',
  };
}

function CriarPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const initial = useMemo(() => readParams(), []);
  const validCategory = CATEGORY_META[initial.category] ? initial.category : 'Tecnologia';

  const [step, setStep] = useState(initial.template && !initial.title ? 2 : 1);

  const [title, setTitle] = useState(initial.title);
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(validCategory);
  const [type, setType] = useState(initial.type || 'Projeto');
  const [institution, setInstitution] = useState(user?.instituicao || '');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [customSkill, setCustomSkill] = useState('');
  const [showEmail, setShowEmail] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(
    VALID_TEMPLATES.includes(initial.template) ? initial.template : 'editorial'
  );
  const [coverUrl, setCoverUrl] = useState(initial.thumb || CATEGORY_META[validCategory].cover);
  const [uploadError, setUploadError] = useState('');
  const [titleError, setTitleError] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [publishError, setPublishError] = useState('');
  const [publishedData, setPublishedData] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => { if (publishedData) window.scrollTo({ top: 0 }); }, [publishedData]);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  // Dados reais digitados pelo estudante → modelo único consumido por todos os templates.
  const previewData = useMemo(() => normalizePortfolio({
    id: 'preview',
    title, subtitle, description, category, type, institution, year,
    skills: selectedSkills,
    thumb: coverUrl,
    templateId: selectedTemplate,
    showEmail,
    author: user ? { id: user.id, nome: user.nome, username: user.username, email: user.email, instituicao: user.instituicao, curso: user.curso, anoSerie: user.anoSerie, cidade: user.cidade, bio: user.bio } : null,
    criadoEm: new Date().toISOString(),
  }, { user, placeholders: true, url: `${origin}/portfolio/…` }),
  [title, subtitle, description, category, type, institution, year, selectedSkills, coverUrl, selectedTemplate, showEmail, user, origin]);

  const suggestions = useMemo(
    () => Array.from(new Set([...(DEFAULT_SKILLS[category] || []), ...SKILL_SUGGESTIONS])),
    [category]
  );

  function chooseCategory(cat) {
    setCategory(cat.id);
    if (!coverUrl || COVERS.some(c => c.url === coverUrl)) setCoverUrl(cat.defaultThumb);
  }

  function toggleSkill(skill) {
    setSelectedSkills(prev => (prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]));
  }

  function addCustomSkill(e) {
    e.preventDefault();
    const s = customSkill.trim();
    if (s && !selectedSkills.includes(s) && selectedSkills.length < 12) setSelectedSkills(prev => [...prev, s]);
    setCustomSkill('');
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError('');
    if (!file.type.startsWith('image/')) { setUploadError('Escolha um arquivo de imagem (PNG, JPG ou SVG).'); return; }
    if (file.size > MAX_UPLOAD_MB * 1024 * 1024) { setUploadError(`A imagem precisa ter até ${MAX_UPLOAD_MB} MB.`); return; }
    try {
      setCoverUrl(await fileToDataUrl(file));
    } catch (err) {
      setUploadError(err.message);
    }
  }

  function goNext(to) {
    if (step === 2 && !title.trim()) { setTitleError(true); document.getElementById('inp-title')?.focus(); return; }
    setStep(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goTo(n) {
    if (n > 2 && !title.trim()) { setStep(2); setTitleError(true); return; }
    setStep(n);
  }

  async function handlePublish() {
    if (!title.trim()) { setStep(2); setTitleError(true); return; }
    setSubmitting(true);
    setPublishError('');
    try {
      const created = await createPortfolio({
        title: title.trim(),
        subtitle: subtitle.trim(),
        description: description.trim() || subtitle.trim(),
        category,
        type,
        thumb: coverUrl,
        skills: selectedSkills,
        templateId: selectedTemplate,
        institution: institution.trim(),
        year: year.trim(),
        showEmail,
        author: user ? { id: user.id, nome: user.nome, username: user.username, email: user.email, instituicao: user.instituicao, curso: user.curso, anoSerie: user.anoSerie, cidade: user.cidade, bio: user.bio } : null,
      });
      const portfolioId = created?.portfolio?.id || Date.now();
      setPublishedData({ ...created?.portfolio, id: portfolioId, link: `${origin}/portfolio/${portfolioId}` });
    } catch {
      setPublishError('Não foi possível publicar agora. Tente novamente em instantes.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopy() {
    if (!publishedData?.link) return;
    try { await navigator.clipboard.writeText(publishedData.link); } catch { /* clipboard indisponível */ }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  }

  /* ───────────── Sucesso ───────────── */
  if (publishedData) {
    const tpl = getTemplate(selectedTemplate);
    return (
      <div className="page-container wiz-success-wrap">
        <section className="wiz-success">
          <Orbs variant="sunset" className="wiz-success-orbs" />
          <div className="wiz-success-copy">
            <span className="wiz-success-badge"><Icon name="check" size={16} stroke={2.6} /> Publicado com sucesso</span>
            <h1 className="display wiz-success-title">
              <span className="light">Seu portfólio</span><br /><em>está no ar.</em>
            </h1>
            <p className="wiz-success-lead">
              Compartilhe o link no currículo, WhatsApp e LinkedIn — ou salve em PDF para anexar em processos seletivos.
            </p>

            <div className="wiz-linkbox">
              <div>
                <small>Link oficial do portfólio</small>
                <strong>{publishedData.link}</strong>
              </div>
              <button type="button" id="btn-copiar-link-criado" className={`btn btn--sm ${copiedLink ? 'btn--sun' : 'btn--light'}`} onClick={handleCopy}>
                <Icon name={copiedLink ? 'check' : 'link'} size={15} stroke={2.2} /> {copiedLink ? 'Copiado!' : 'Copiar'}
              </button>
            </div>

            <div className="wiz-success-actions">
              <button type="button" className="btn btn--primary" onClick={() => navigate(`/portfolio/${publishedData.id}`)}>
                Abrir portfólio <Icon name="arrowUpRight" size={17} className="btn-arrow" />
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => navigate(`/portfolio/${publishedData.id}?print=1`)}>
                <Icon name="download" size={17} /> Salvar em PDF
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => navigate('/portfolios')}>Ver galeria</button>
            </div>
          </div>

          <div className="wiz-success-preview" aria-hidden="true">
            <span className="wiz-success-tag">{tpl.name}</span>
            <ScaledPreview baseHeight={760}>
              <PortfolioRenderer data={{ ...previewData, id: publishedData.id, placeholders: false }} templateId={selectedTemplate} mode="preview" />
            </ScaledPreview>
          </div>
        </section>
      </div>
    );
  }

  /* ───────────── Assistente ───────────── */
  const progress = ((step - 1) / (STEPS.length - 1)) * 100;
  const currentTpl = getTemplate(selectedTemplate);
  const checklist = [
    { ok: !!title.trim(), label: 'Título definido' },
    { ok: !!category, label: 'Categoria escolhida' },
    { ok: selectedSkills.length > 0, label: `Habilidades (${selectedSkills.length})` },
    { ok: !!description.trim(), label: 'Descrição escrita' },
    { ok: !!coverUrl, label: 'Capa definida' },
  ];

  return (
    <div className="page-container wiz">
      <header className="wiz-head">
        <div>
          <p className="eyebrow anim-up">Assistente de criação</p>
          <h1 className="display page-title anim-up" style={{ '--i': 1 }}>
            <span className="light">Monte seu</span> <span className="bold">portfólio</span>
          </h1>
        </div>
        <p className="page-lead anim-up" style={{ '--i': 2 }}>Quatro passos rápidos. A pré-visualização ao lado usa os seus dados em tempo real.</p>
      </header>

      <nav className="wiz-steps" aria-label="Etapas da criação">
        <div className="wiz-steps-track" aria-hidden="true"><i style={{ width: `${progress}%` }} /></div>
        <ol>
          {STEPS.map(s => {
            const done = step > s.n;
            const active = step === s.n;
            return (
              <li key={s.n}>
                <button
                  type="button"
                  className={`wiz-step${active ? ' is-active' : ''}${done ? ' is-done' : ''}`}
                  onClick={() => goTo(s.n)}
                  aria-current={active ? 'step' : undefined}
                >
                  <span className="wiz-step-dot">{done ? <Icon name="check" size={15} stroke={3} /> : s.n}</span>
                  <span className="wiz-step-label">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="wiz-layout">
        <section className="wiz-panel" key={step} aria-label={`Passo ${step} de 4`}>
          {/* ── Passo 1 ── */}
          {step === 1 && (
            <div className="wiz-body">
              <p className="eyebrow">Passo 1 de 4</p>
              <h2 className="wiz-title">Qual é o foco do seu <em>portfólio?</em></h2>
              <p className="wiz-sub">Escolha a área principal. Ela define a capa, as habilidades sugeridas e o template recomendado.</p>

              <div className="cat-grid" role="radiogroup" aria-label="Categoria">
                {CATEGORIES.map((cat, i) => {
                  const on = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      className={`cat-card cat-card--${CATEGORY_META[cat.id].key}${on ? ' is-on' : ''}`}
                      style={{ '--i': i, '--accent': CATEGORY_META[cat.id].accent }}
                      onClick={() => chooseCategory(cat)}
                    >
                      <span className="cat-card-icon"><Icon name={cat.icon} size={22} /></span>
                      <strong>{cat.title}</strong>
                      <small>{cat.desc}</small>
                      <span className="cat-card-check" aria-hidden="true"><Icon name="check" size={14} stroke={3} /></span>
                    </button>
                  );
                })}
              </div>

              <div className="wiz-actions wiz-actions--end">
                <button type="button" className="btn btn--primary" onClick={() => goNext(2)}>
                  Continuar para conteúdo <Icon name="arrowRight" size={17} className="btn-arrow" />
                </button>
              </div>
            </div>
          )}

          {/* ── Passo 2 ── */}
          {step === 2 && (
            <div className="wiz-body">
              <p className="eyebrow">Passo 2 de 4</p>
              <h2 className="wiz-title">Conte a <em>sua história.</em></h2>
              <p className="wiz-sub">Título, slogan, descrição e as habilidades que você quer destacar.</p>

              <div className="field">
                <label className="field-label" htmlFor="inp-title">Título do portfólio / projeto *</label>
                <input
                  id="inp-title" type="text" className="input"
                  placeholder="Ex.: Sistema de gestão escolar"
                  value={title} maxLength={90}
                  aria-invalid={titleError || undefined} aria-describedby={titleError ? 'title-err' : undefined}
                  onChange={e => { setTitle(e.target.value); if (titleError) setTitleError(false); }}
                  required
                />
                {titleError && <span id="title-err" className="field-error" role="alert">Informe um título para continuar.</span>}
              </div>

              <div className="field">
                <label className="field-label" htmlFor="inp-subtitle">Slogan ou subtítulo de impacto</label>
                <input id="inp-subtitle" type="text" className="input" placeholder="Ex.: Solução simples para organizar a rotina da escola" value={subtitle} maxLength={140} onChange={e => setSubtitle(e.target.value)} />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="inp-desc">Descrição detalhada</label>
                <textarea id="inp-desc" className="textarea" rows={5} placeholder="Explique os objetivos, tecnologias utilizadas, desafios superados e o impacto alcançado…" value={description} onChange={e => setDescription(e.target.value)} />
                <span className="field-hint">Dica: separe os parágrafos com Enter — cada template os organiza de um jeito.</span>
              </div>

              <div className="field">
                <span className="field-label" id="skills-label">Habilidades e tecnologias</span>
                <div className="skill-picker" role="group" aria-labelledby="skills-label">
                  {suggestions.map(skill => {
                    const on = selectedSkills.includes(skill);
                    return (
                      <button key={skill} type="button" className={`chip chip--sm${on ? ' is-active' : ''}`} aria-pressed={on} onClick={() => toggleSkill(skill)}>
                        {on ? <Icon name="check" size={12} stroke={3} /> : <Icon name="plus" size={12} stroke={2.6} />} {skill}
                      </button>
                    );
                  })}
                  {selectedSkills.filter(s => !suggestions.includes(s)).map(skill => (
                    <button key={skill} type="button" className="chip chip--sm is-active" aria-pressed="true" onClick={() => toggleSkill(skill)}>
                      <Icon name="check" size={12} stroke={3} /> {skill}
                    </button>
                  ))}
                </div>
                <form className="skill-add" onSubmit={addCustomSkill}>
                  <label htmlFor="inp-skill" className="sr-only">Adicionar outra habilidade</label>
                  <input id="inp-skill" className="input" type="text" placeholder="Outra habilidade…" value={customSkill} maxLength={30} onChange={e => setCustomSkill(e.target.value)} />
                  <button type="submit" className="btn btn--ghost btn--sm">Adicionar</button>
                </form>
              </div>

              <div className="wiz-grid-2">
                <div className="field">
                  <label className="field-label" htmlFor="sel-type">Tipo de trabalho</label>
                  <select id="sel-type" className="select" value={type} onChange={e => setType(e.target.value)}>
                    <option value="Projeto">Projeto</option>
                    <option value="Pesquisa">Pesquisa</option>
                    <option value="Apresentação">Apresentação</option>
                    <option value="Relatório">Relatório</option>
                  </select>
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="inp-year">Ano</label>
                  <input id="inp-year" type="text" inputMode="numeric" className="input" value={year} maxLength={4} onChange={e => setYear(e.target.value.replace(/\D/g, ''))} />
                </div>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="inp-inst">Instituição ou empresa</label>
                <input id="inp-inst" type="text" className="input" placeholder="Ex.: IFCE, SENAI, Startup X…" value={institution} onChange={e => setInstitution(e.target.value)} />
              </div>

              <label className="switch">
                <input type="checkbox" checked={showEmail} onChange={e => setShowEmail(e.target.checked)} />
                <span className="switch-ui" aria-hidden="true" />
                <span>
                  Mostrar meu e-mail na página pública
                  <small>{user?.email ? user.email : 'Seu e-mail de cadastro'} aparece na seção de contato.</small>
                </span>
              </label>

              <div className="wiz-actions">
                <button type="button" className="btn btn--ghost" onClick={() => setStep(1)}><Icon name="arrowLeft" size={17} /> Voltar</button>
                <button type="button" className="btn btn--primary" onClick={() => goNext(3)}>
                  Escolher template <Icon name="arrowRight" size={17} className="btn-arrow" />
                </button>
              </div>
            </div>
          )}

          {/* ── Passo 3 ── */}
          {step === 3 && (
            <div className="wiz-body">
              <p className="eyebrow">Passo 3 de 4</p>
              <h2 className="wiz-title">Escolha o <em>visual.</em></h2>
              <p className="wiz-sub">Cada miniatura é o seu portfólio de verdade, com os dados que você preencheu. Estrutura, tipografia e paleta mudam em cada modelo.</p>

              <div className="tpl-picker" role="radiogroup" aria-label="Templates">
                {TEMPLATES.map((t, i) => {
                  const on = selectedTemplate === t.id;
                  const suggested = CATEGORIES.find(c => c.id === category)?.suggest === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      className={`tpl-opt${on ? ' is-on' : ''}`}
                      style={{ '--i': i }}
                      onClick={() => setSelectedTemplate(t.id)}
                    >
                      <span className="tpl-opt-frame">
                        <ScaledPreview baseHeight={760}>
                          <PortfolioRenderer data={previewData} templateId={t.id} mode="preview" />
                        </ScaledPreview>
                        {suggested && <span className="tpl-opt-rec">Recomendado</span>}
                        <span className="tpl-opt-check" aria-hidden="true"><Icon name="check" size={16} stroke={3} /></span>
                      </span>
                      <span className="tpl-opt-meta">
                        <strong>{t.name}</strong>
                        <small>{t.desc}</small>
                        <span className="tpl-opt-pal">{t.palette.map(c => <i key={c} style={{ background: c }} />)}<em>{t.fonts}</em></span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="wiz-actions">
                <button type="button" className="btn btn--ghost" onClick={() => setStep(2)}><Icon name="arrowLeft" size={17} /> Voltar</button>
                <button type="button" className="btn btn--primary" onClick={() => goNext(4)}>
                  Capa e publicação <Icon name="arrowRight" size={17} className="btn-arrow" />
                </button>
              </div>
            </div>
          )}

          {/* ── Passo 4 ── */}
          {step === 4 && (
            <div className="wiz-body">
              <p className="eyebrow">Passo 4 de 4</p>
              <h2 className="wiz-title">Capa e <em>publicação.</em></h2>
              <p className="wiz-sub">Escolha uma ilustração do TechPortfolio ou envie uma foto do seu próprio projeto.</p>

              <span className="field-label" id="cover-label">Ilustrações recomendadas</span>
              <div className="cover-grid" role="radiogroup" aria-labelledby="cover-label">
                {COVERS.map(c => (
                  <button key={c.url} type="button" role="radio" aria-checked={coverUrl === c.url} className={`cover-opt${coverUrl === c.url ? ' is-on' : ''}`} onClick={() => setCoverUrl(c.url)}>
                    <img src={c.url} alt="" />
                    <span>{c.label}</span>
                    <i className="cover-opt-check" aria-hidden="true"><Icon name="check" size={13} stroke={3} /></i>
                  </button>
                ))}
              </div>

              <span className="field-label" style={{ marginTop: 26, display: 'block' }}>Ou envie sua própria imagem</span>
              <button type="button" className="dropzone" onClick={() => fileRef.current?.click()}>
                <Icon name="upload" size={26} />
                <span><strong>Clique para enviar uma foto</strong> do projeto</span>
                <small>PNG, JPG ou SVG até {MAX_UPLOAD_MB} MB</small>
              </button>
              <input ref={fileRef} id="cover-file-input" type="file" accept="image/*" className="sr-only" onChange={handleFileUpload} tabIndex={-1} />
              {uploadError && <p className="alert alert--error" role="alert"><Icon name="close" size={16} /> <span>{uploadError}</span></p>}

              <div className="wiz-review">
                <p className="eyebrow">Resumo</p>
                <dl>
                  <div><dt>Título</dt><dd>{title || '—'}</dd></div>
                  <div><dt>Categoria</dt><dd>{category}</dd></div>
                  <div><dt>Template</dt><dd>{currentTpl.name}</dd></div>
                  <div><dt>Habilidades</dt><dd>{selectedSkills.length ? selectedSkills.join(', ') : 'Sugeridas pela categoria'}</dd></div>
                </dl>
              </div>

              {publishError && <p className="alert alert--error" role="alert"><Icon name="close" size={16} /> <span>{publishError}</span></p>}

              <div className="wiz-actions">
                <button type="button" className="btn btn--ghost" onClick={() => setStep(3)}><Icon name="arrowLeft" size={17} /> Voltar</button>
                <button type="button" id="btn-publicar" className={`btn btn--primary btn--lg${submitting ? ' is-loading' : ''}`} onClick={handlePublish} disabled={submitting}>
                  {submitting ? <><span className="spinner" /> Publicando…</> : <><Icon name="rocket" size={18} /> Publicar portfólio</>}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* ── Pré-visualização ao vivo ── */}
        <aside className="wiz-aside" aria-label="Pré-visualização">
          <div className="wiz-live">
            <div className="wiz-live-head">
              <span className="wiz-live-dot" aria-hidden="true" /> <strong>Pré-visualização ao vivo</strong>
              <span className="tag">{currentTpl.name}</span>
            </div>
            <div className="wiz-live-frame">
              <ScaledPreview baseHeight={820}>
                <PortfolioRenderer data={previewData} templateId={selectedTemplate} mode="preview" />
              </ScaledPreview>
            </div>
            <ul className="wiz-check">
              {checklist.map(c => (
                <li key={c.label} className={c.ok ? 'ok' : ''}>
                  <span aria-hidden="true">{c.ok ? <Icon name="check" size={12} stroke={3} /> : null}</span>{c.label}
                </li>
              ))}
            </ul>
            <p className="wiz-live-note">Os campos vazios aparecem com texto de exemplo até você preencher.</p>
          </div>
        </aside>
      </div>
      <p className="wiz-back"><Link to="/inicio" className="text-link text-link--light"><Icon name="arrowLeft" size={15} /> Voltar ao início</Link></p>
    </div>
  );
}

export default CriarPage;
