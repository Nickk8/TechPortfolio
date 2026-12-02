import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link } from '../router';
import { useAuth } from '../context/AuthContext';
import { fetchPortfolioById, fetchPortfolios, fetchMyPortfolios, likePortfolio } from '../services/api';
import { normalizePortfolio, getTemplate } from '../lib/portfolioModel';
import { useDocumentTitle } from '../lib/hooks';
import PortfolioRenderer from '../components/templates/PortfolioRenderer';
import Icon from '../components/Icon';
import { EmptyState } from '../components/Art';
import { LogoMark } from '../components/Logo';

function PortfolioDetalhePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [portfolio, setPortfolio] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dockHidden, setDockHidden] = useState(false);
  const printedRef = useRef(false);

  useEffect(() => {
    let isCurrent = true;
    setLoading(true);
    setLiked(false);
    printedRef.current = false;
    window.scrollTo({ top: 0 });

    fetchPortfolioById(id).then(async data => {
      if (!isCurrent) return;
      if (data) {
        setPortfolio(data);
        setLikes(data.likes || 0);
        try {
          const list = await fetchPortfolios();
          if (isCurrent) {
            const sameAuthor = data.author?.id != null
              ? list.filter(p => String(p.author?.id) === String(data.author.id))
              : [];
            const pool = sameAuthor.length > 1 ? sameAuthor : list.filter(p => p.category === data.category);
            setRelated(pool.filter(p => String(p.id) !== String(data.id)).slice(0, 3));
          }
        } catch { /* a seção de outros trabalhos é opcional */ }
      }
      setLoading(false);
    });

    return () => { isCurrent = false; };
  }, [id]);

  const currentUrl = typeof window !== 'undefined' ? `${window.location.origin}/portfolio/${id}` : '';

  // O estudante só é "autor" quando o portfólio é dele; nos demais usamos o autor gravado.
  const model = useMemo(() => {
    if (!portfolio) return null;
    const isMine = fetchMyPortfolios(user).some(p => String(p.id) === String(portfolio.id));
    // Nos portfólios do próprio usuário, o autor reflete o perfil atual (ex.: ano/série atualizado).
    const source = isMine && user
      ? { ...portfolio, author: { ...(portfolio.author || {}), id: user.id, nome: user.nome, username: user.username, email: user.email, instituicao: user.instituicao, curso: user.curso, anoSerie: user.anoSerie, cidade: user.cidade, bio: user.bio } }
      : portfolio;
    return normalizePortfolio(source, { user: isMine ? user : null, url: currentUrl, related });
  }, [portfolio, related, user, currentUrl]);

  const title = model ? `${model.title} — ${model.author.name}` : 'Portfólio — TechPortfolio';
  useDocumentTitle(title);

  // ?print=1 (vindo do card, do catálogo ou da tela de publicação) abre o diálogo de PDF.
  useEffect(() => {
    if (!model || printedRef.current) return undefined;
    const params = new URLSearchParams(window.location.search);
    if (params.get('print') !== '1') return undefined;
    const t = setTimeout(() => {
      printedRef.current = true;
      params.delete('print');
      const qs = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
      window.print();
    }, 1100);
    return () => clearTimeout(t);
  }, [model]);

  // Esconde o dock ao chegar no rodapé da página para não cobrir o contato.
  useEffect(() => {
    function onScroll() {
      const nearEnd = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 140;
      setDockHidden(nearEnd);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(currentUrl);
    } catch { /* clipboard indisponível: o link continua visível na barra do navegador */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  function handlePrintPDF() {
    window.print();
  }

  async function handleLike() {
    if (liked) return;
    setLiked(true);
    setLikes(prev => prev + 1);
    if (portfolio?.id) await likePortfolio(portfolio.id);
  }

  function handleShareWhatsApp() {
    const text = encodeURIComponent(`Confira meu portfólio digital: "${portfolio?.title}" no link: ${currentUrl}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank', 'noopener');
  }

  function handleShareLinkedIn() {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`, '_blank', 'noopener');
  }

  function handleBack() {
    if (window.history.length > 1) navigate(-1);
    else navigate(user ? '/portfolios' : '/login');
  }

  if (loading) {
    return (
      <div className="pub pub--state" aria-busy="true" aria-live="polite">
        <div className="pub-loading">
          <LogoMark size={64} />
          <span className="spinner pub-spinner" aria-hidden="true" />
          <p>Carregando portfólio…</p>
        </div>
      </div>
    );
  }

  if (!portfolio || !model) {
    return (
      <div className="pub pub--state">
        <div className="pub-missing">
          <EmptyState
            title="Portfólio não encontrado"
            text="O link pode estar expirado ou o endereço informado não existe."
            action={<button type="button" className="btn btn--primary" onClick={() => navigate(user ? '/portfolios' : '/login')}>Explorar outros portfólios <Icon name="arrowRight" size={16} className="btn-arrow" /></button>}
          />
        </div>
      </div>
    );
  }

  const data = { ...model, likes };
  const tpl = getTemplate(model.templateId);

  return (
    <div className="pub">
      <a href="#portfolio-conteudo" className="skip-link no-print">Ir para o portfólio</a>

      {/* ── Barra superior de ações (não sai no PDF) ── */}
      <div className="pub-bar no-print">
        <button type="button" onClick={handleBack} className="pub-back" aria-label="Voltar">
          <Icon name="arrowLeft" size={18} /> <span>Voltar</span>
        </button>
        <Link to={user ? '/inicio' : '/login'} className="pub-brand" aria-label="TechPortfolio">
          <LogoMark size={30} bg={false} /> <span className="logo-word">Tech<span>Portfolio</span></span>
        </Link>
        <span className="pub-tpl">{tpl.name}</span>
      </div>

      <main id="portfolio-conteudo" className="pub-stage" tabIndex={-1}>
        <PortfolioRenderer data={data} templateId={model.templateId} mode="full" />
      </main>

      {/* ── Dock de ações (não sai no PDF) ── */}
      <div className={`pub-dock no-print${dockHidden ? ' is-hidden' : ''}`} role="toolbar" aria-label="Ações do portfólio">
        <button type="button" id="btn-curtir" onClick={handleLike} className={`dock-btn dock-like${liked ? ' is-on' : ''}`} aria-pressed={liked} title="Curtir este projeto">
          <Icon name="heart" size={18} filled={liked} /> <span className="dock-count">{likes}</span>
        </button>
        <span className="dock-sep" aria-hidden="true" />
        <button type="button" id="btn-copiar-link" onClick={handleCopyLink} className={`dock-btn${copied ? ' is-ok' : ''}`} title="Copiar link compartilhável do portfólio">
          <Icon name={copied ? 'check' : 'link'} size={18} stroke={copied ? 2.6 : 2} /> <span>{copied ? 'Link copiado!' : 'Copiar link'}</span>
        </button>
        <button type="button" onClick={handleShareWhatsApp} className="dock-btn" title="Compartilhar no WhatsApp">
          <Icon name="whatsapp" size={18} /> <span>WhatsApp</span>
        </button>
        <button type="button" onClick={handleShareLinkedIn} className="dock-btn" title="Compartilhar no LinkedIn">
          <Icon name="linkedin" size={18} /> <span>LinkedIn</span>
        </button>
        <button type="button" id="btn-baixar-pdf" onClick={handlePrintPDF} className="dock-btn dock-pdf" title="Salvar ou imprimir este portfólio em PDF">
          <Icon name="download" size={18} /> <span>Salvar em PDF</span>
        </button>
      </div>
    </div>
  );
}

export default PortfolioDetalhePage;
