import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from '../router';
import { useAuth } from '../context/AuthContext';
import PortfolioCard from '../components/PortfolioCard';
import Icon from '../components/Icon';
import { Orbs, EmptyState } from '../components/Art';
import { fetchPortfolios, fetchUsuario, fetchMyPortfolios, updateProfile } from '../services/api';
import { initialsOf } from '../lib/portfolioModel';

const GRADE_SUGGESTIONS = ['1º Ano', '2º Ano', '3º Ano', '4º Ano', 'Concluinte', 'Egresso'];

function EditProfileDialog({ usuario, onClose, onSaved }) {
  const [form, setForm] = useState({
    instituicao: usuario.instituicao || '',
    curso: usuario.curso || '',
    anoSerie: usuario.anoSerie || '',
    cidade: usuario.cidade || '',
    bio: usuario.bio || '',
  });
  const [saving, setSaving] = useState(false);
  const firstRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    firstRef.current?.focus();
    document.body.style.overflow = 'hidden';
    function onKey(e) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && dialogRef.current) {
        const items = dialogRef.current.querySelectorAll('button, input, textarea, select, [href]');
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus?.();
    };
  }, [onClose]);

  const set = key => e => setForm(prev => ({ ...prev, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const result = await updateProfile(form, usuario);
    setSaving(false);
    onSaved(result.usuario);
  }

  return (
    <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="edit-profile-title" ref={dialogRef}>
        <div className="modal-head">
          <div>
            <p className="eyebrow">Perfil do estudante</p>
            <h2 id="edit-profile-title" className="modal-title">Editar <em>perfil</em></h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar"><Icon name="close" size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="field">
            <label className="field-label" htmlFor="ep-inst">Instituição</label>
            <input id="ep-inst" ref={firstRef} className="input" type="text" maxLength={150} placeholder="Ex.: IFCE, SENAI, Colégio Estadual…" value={form.instituicao} onChange={set('instituicao')} />
          </div>
          <div className="wiz-grid-2">
            <div className="field">
              <label className="field-label" htmlFor="ep-curso">Curso</label>
              <input id="ep-curso" className="input" type="text" maxLength={120} placeholder="Ex.: Técnico em Informática" value={form.curso} onChange={set('curso')} />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="ep-ano">Ano / Série</label>
              <input id="ep-ano" className="input" type="text" list="ep-ano-list" maxLength={40} placeholder="Selecione ou digite" value={form.anoSerie} onChange={set('anoSerie')} />
              <datalist id="ep-ano-list">{GRADE_SUGGESTIONS.map(g => <option key={g} value={g} />)}</datalist>
            </div>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="ep-cidade">Cidade</label>
            <input id="ep-cidade" className="input" type="text" maxLength={80} placeholder="Ex.: Fortaleza - CE" value={form.cidade} onChange={set('cidade')} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="ep-bio">Sobre você</label>
            <textarea id="ep-bio" className="textarea" rows={4} maxLength={400} placeholder="Conte em poucas linhas quem você é e o que gosta de criar." value={form.bio} onChange={set('bio')} />
            <span className="field-hint">{form.bio.length}/400</span>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>Cancelar</button>
            <button type="submit" id="btn-salvar-perfil" className={`btn btn--primary${saving ? ' is-loading' : ''}`} disabled={saving}>
              {saving ? <><span className="spinner" /> Salvando…</> : <><Icon name="check" size={16} stroke={2.6} /> Salvar alterações</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UsuarioPage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [savedNote, setSavedNote] = useState('');
  const [usuario, setUsuario] = useState(user || { nome: 'Visitante', username: 'usuario' });
  const [mine, setMine] = useState([]);
  const [community, setCommunity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) setUsuario(user);
    let current = true;
    fetchUsuario().then(data => { if (current && data) setUsuario(data); });
    const own = fetchMyPortfolios(user);
    setMine(own);
    fetchPortfolios().then(data => {
      if (!current) return;
      const ownIds = new Set(own.map(p => String(p.id)));
      setCommunity((data || []).filter(p => !ownIds.has(String(p.id))).slice(0, 3));
      setLoading(false);
    }).catch(() => current && setLoading(false));
    return () => { current = false; };
  }, [user]);

  const initials = initialsOf(usuario.nome);

  const extras = [
    { label: 'Instituição', value: usuario.instituicao, icon: 'cap' },
    { label: 'Curso', value: usuario.curso, icon: 'file' },
    { label: 'Ano / Série', value: usuario.anoSerie, icon: 'star' },
    { label: 'Cidade', value: usuario.cidade, icon: 'pin' },
  ];
  const isCustomer = Boolean(user);

  function handleSaved(updated) {
    setUsuario(updated);
    updateUser(updated);
    setEditing(false);
    setSavedNote('Perfil atualizado.');
    setTimeout(() => setSavedNote(''), 3500);
  }

  // Habilidades agregadas dos portfólios do próprio estudante (dados reais).
  const skills = useMemo(() => {
    const counts = new Map();
    mine.forEach(p => (p.skills || []).forEach(s => counts.set(s, (counts.get(s) || 0) + 1)));
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).map(([s]) => s);
  }, [mine]);

  const totalLikes = mine.reduce((s, p) => s + (Number(p.likes) || 0), 0);
  const totalViews = mine.reduce((s, p) => s + (Number(p.views) || 0), 0);

  return (
    <div className="page-container">
      {savedNote && <p className="toast" role="status">{savedNote}</p>}
      {editing && <EditProfileDialog usuario={usuario} onClose={() => setEditing(false)} onSaved={handleSaved} />}
      {/* ── Cartão de perfil ── */}
      <section className="profile">
        <div className="profile-banner" aria-hidden="true">
          <Orbs variant="sunset" className="profile-orbs" />
          <svg className="profile-art" viewBox="0 0 600 220" preserveAspectRatio="xMidYMid slice" fill="none">
            <circle cx="470" cy="110" r="74" fill="#2455FF" />
            <path d="M380 220a110 110 0 0 1 220 0z" fill="#FFC928" />
            <circle cx="300" cy="60" r="34" fill="#FF572D" />
            <path d="M40 150q24-30 48 0t48 0 48 0" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".85" />
            <circle cx="540" cy="40" r="16" stroke="#fff" strokeWidth="2" />
          </svg>
        </div>

        <div className="profile-main">
          <div className="profile-avatar" aria-hidden="true"><span>{initials}</span></div>

          <div className="profile-id">
            <p className="eyebrow">Perfil do estudante</p>
            <h1 className="display profile-name">{usuario.nome}</h1>
            <p className="profile-meta">
              <span className="profile-handle">@{usuario.username}</span>
              {usuario.email && <><span aria-hidden="true">·</span><span>{usuario.email}</span></>}
              {usuario.papel && <span className="tag">{usuario.papel}</span>}
            </p>
            {usuario.bio && <p className="profile-bio">{usuario.bio}</p>}
          </div>

          <div className="profile-actions">
            {isCustomer && (
              <button type="button" id="btn-editar-perfil" onClick={() => setEditing(true)} className="btn btn--ghost">
                <Icon name="edit" size={16} /> Editar perfil
              </button>
            )}
            <button type="button" id="btn-novo-portfolio" onClick={() => navigate('/criar')} className="btn btn--sun">
              <Icon name="plus" size={16} stroke={2.4} /> Novo portfólio
            </button>
          </div>
        </div>

        <dl className="profile-facts">
          {extras.map(item => (
            <div className="fact" key={item.label}>
              <span className="fact-icon"><Icon name={item.icon} size={16} /></span>
              <dt>{item.label}</dt>
              <dd>
                {item.value || (isCustomer
                  ? <button type="button" className="fact-add" onClick={() => setEditing(true)}>+ Adicionar</button>
                  : <span className="muted">—</span>)}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Resumo + habilidades ── */}
      <section className="profile-grid">
        <div className="profile-numbers">
          <div><strong>{mine.length}</strong><span>portfólios</span></div>
          <div><strong>{totalLikes}</strong><span>curtidas</span></div>
          <div><strong>{totalViews}</strong><span>visualizações</span></div>
        </div>

        <div className="profile-skills card">
          <p className="eyebrow">Habilidades</p>
          {skills.length > 0 ? (
            <ul className="skill-cloud">
              {skills.map((s, i) => <li key={s} className={`skill-pill k${i % 4}`}>{s}</li>)}
            </ul>
          ) : (
            <p className="muted">As habilidades escolhidas nos seus portfólios aparecem aqui.</p>
          )}
        </div>
      </section>

      {/* ── Meus portfólios ── */}
      <section className="block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Projetos e trabalhos publicados</p>
            <h2 className="display section-title"><span className="light">Meus</span> <em>portfólios</em></h2>
          </div>
          {mine.length > 0 && (
            <Link to="/portfolios" id="link-ver-todos" className="text-link text-link--light">
              Ver galeria <Icon name="arrowRight" size={15} />
            </Link>
          )}
        </div>

        {mine.length > 0 ? (
          <div className="portfolio-grid">
            {mine.slice(0, 6).map((p, i) => <PortfolioCard key={p.id} portfolio={p} index={i} />)}
          </div>
        ) : (
          <EmptyState
            title="Você ainda não criou nenhum portfólio"
            text="Comece agora — leva poucos minutos e você já sai com um link para compartilhar."
            action={
              <button id="btn-criar-primeiro" type="button" className="btn btn--primary" onClick={() => navigate('/criar')}>
                Criar meu primeiro portfólio <Icon name="arrowRight" size={16} className="btn-arrow" />
              </button>
            }
          />
        )}
      </section>

      {/* ── Inspiração ── */}
      {!loading && community.length > 0 && (
        <section className="block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Da comunidade</p>
              <h2 className="display section-title"><span className="light">Para se</span> <em>inspirar</em></h2>
            </div>
            <Link to="/portfolios" className="text-link text-link--light">Ver todos <Icon name="arrowRight" size={15} /></Link>
          </div>
          <div className="portfolio-grid">
            {community.map((p, i) => <PortfolioCard key={p.id} portfolio={p} index={i} />)}
          </div>
        </section>
      )}
    </div>
  );
}

export default UsuarioPage;
