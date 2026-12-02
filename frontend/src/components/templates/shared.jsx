import { useState } from 'react';
import { Link } from '../../router';
import { categoryMeta } from '../../lib/portfolioModel';
import Icon from '../Icon';

/** Tamanho tipográfico do título conforme o comprimento (evita estourar o layout). */
export function titleSize(title = '') {
  const n = title.length;
  if (n <= 14) return 'xl';
  if (n <= 30) return 'lg';
  if (n <= 52) return 'md';
  return 'sm';
}

/** Separa o título para composições "serifa leve + sans pesada". */
export function splitTitle(title = '') {
  const words = title.trim().split(/\s+/);
  if (words.length <= 1) return { head: '', tail: words[0] || '' };
  return { head: words.slice(0, -1).join(' '), tail: words[words.length - 1] };
}

/** Atributos de revelação ao rolar (somente no modo completo). */
export function rv(full, i = 0) {
  return full ? { 'data-reveal': '', style: { '--i': i } } : {};
}

export function CoverImg({ src, category, className, alt = '' }) {
  const [ok, setOk] = useState(true);
  const fallback = categoryMeta(category).cover;
  return (
    <img
      src={ok && src ? src : fallback}
      alt={alt}
      className={className}
      onError={() => setOk(false)}
      loading="eager"
      draggable="false"
    />
  );
}

/** Cartão de "outros trabalhos do autor" — estilizado por cada template via classes. */
export function RelatedList({ items = [], className = 'tpl-rel-list' }) {
  if (!items.length) return null;
  return (
    <ul className={className}>
      {items.map((p, i) => (
        <li key={p.id} className="tpl-rel" style={{ '--i': i }}>
          <Link to={`/portfolio/${p.id}`} className="tpl-rel-link">
            <span className="tpl-rel-media"><CoverImg src={p.thumb} category={p.category} /></span>
            <span className="tpl-rel-meta">
              <small>{p.category}</small>
              <strong>{p.title}</strong>
            </span>
            <Icon name="arrowUpRight" size={18} stroke={2} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function mailHref(email) {
  return email ? `mailto:${email}` : '';
}

export function shortUrl(url = '') {
  return url.replace(/^https?:\/\//, '');
}

export function citationText(d) {
  const parts = [
    `${d.author.name.toUpperCase()}.`,
    `${d.title}.`,
    d.institution ? `${d.institution},` : '',
    d.year ? `${d.year}.` : '',
    d.url ? `Disponível em: ${d.url}.` : '',
  ].filter(Boolean);
  return parts.join(' ');
}
