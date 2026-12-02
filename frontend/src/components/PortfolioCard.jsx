import { useState } from 'react';
import { useNavigate, Link } from '../router';
import { likePortfolio } from '../services/api';
import { categoryMeta } from '../lib/portfolioModel';
import Icon from './Icon';

function PortfolioCard({ portfolio, variant = 'default', index = 0 }) {
  const navigate = useNavigate();
  const [likes, setLikes] = useState(portfolio.likes ?? 0);
  const [liked, setLiked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imgOk, setImgOk] = useState(true);

  const meta = categoryMeta(portfolio.category);
  const href = `/portfolio/${portfolio.id}`;
  const cover = imgOk && portfolio.thumb ? portfolio.thumb : meta.cover;

  async function handleLike(e) {
    e.stopPropagation();
    if (liked) return;
    setLiked(true);
    setLikes(prev => prev + 1);
    const res = await likePortfolio(portfolio.id);
    if (res?.curtidas) setLikes(res.curtidas);
  }

  async function handleCopyLink(e) {
    e.stopPropagation();
    const url = `${window.location.origin}${href}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* clipboard indisponível: o link continua acessível pelo card */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleOpenPDF(e) {
    e.stopPropagation();
    navigate(`${href}?print=1`);
  }

  return (
    <article
      className={`pcard pcard--${variant} pcard--${meta.key} anim-up`}
      id={`portfolio-card-${portfolio.id}`}
      style={{ '--i': Math.min(index, 8), '--accent': meta.accent, '--accent-soft': meta.soft }}
    >
      <div className="pcard-media">
        <img
          src={cover}
          alt=""
          loading="lazy"
          onError={() => setImgOk(false)}
        />
        <span className="pcard-cat">
          <i aria-hidden="true" />
          {portfolio.category}
        </span>
        <div className="pcard-quick">
          <button
            type="button"
            onClick={handleCopyLink}
            className={`pcard-quick-btn${copied ? ' ok' : ''}`}
            title="Copiar link do portfólio"
            aria-label={copied ? 'Link copiado' : `Copiar link de ${portfolio.title}`}
          >
            <Icon name={copied ? 'check' : 'link'} size={15} stroke={2.2} />
            <span>{copied ? 'Copiado' : 'Link'}</span>
          </button>
        </div>
      </div>

      <div className="pcard-body">
        <p className="pcard-type">{[portfolio.type, portfolio.year].filter(Boolean).join(' · ') || meta.label}</p>
        <h3 className="pcard-title">
          <Link to={href} className="pcard-link">{portfolio.title}</Link>
        </h3>
        {variant === 'feature' && portfolio.description && (
          <p className="pcard-desc">{portfolio.description}</p>
        )}

        <div className="pcard-footer">
          <button
            type="button"
            className={`pcard-stat heart${liked ? ' liked' : ''}`}
            onClick={handleLike}
            aria-pressed={liked}
            aria-label={`Curtir (${likes} curtidas)`}
          >
            <Icon name="heart" size={16} filled={liked} />
            <span>{likes}</span>
          </button>
          <span className="pcard-stat" title="Visualizações">
            <Icon name="eye" size={16} />
            <span>{portfolio.views ?? 0}</span>
          </span>
          <button
            type="button"
            onClick={handleOpenPDF}
            className="pcard-pdf"
            title="Abrir e salvar em PDF"
            aria-label={`Salvar ${portfolio.title} em PDF`}
          >
            <Icon name="file" size={14} stroke={2} /> PDF
          </button>
          <span className="pcard-go" aria-hidden="true"><Icon name="arrowUpRight" size={18} stroke={2.2} /></span>
        </div>
      </div>
    </article>
  );
}

export default PortfolioCard;
