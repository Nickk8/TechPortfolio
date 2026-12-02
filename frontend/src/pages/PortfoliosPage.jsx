import { useState, useEffect, useMemo } from 'react';
import { Link } from '../router';
import PortfolioCard from '../components/PortfolioCard';
import Icon from '../components/Icon';
import { EmptyState } from '../components/Art';
import { fetchPortfolios } from '../services/api';
import { categoryMeta } from '../lib/portfolioModel';

const CATEGORIES = ['Todos', 'Tecnologia', 'Pesquisa acadêmica', 'Design', 'Inovação'];

const SORTS = [
  { id: 'recentes', label: 'Mais recentes' },
  { id: 'curtidas', label: 'Mais curtidos' },
  { id: 'vistos', label: 'Mais vistos' },
];

function sortList(list, sort) {
  const copy = [...list];
  if (sort === 'curtidas') return copy.sort((a, b) => (b.likes || 0) - (a.likes || 0));
  if (sort === 'vistos') return copy.sort((a, b) => (b.views || 0) - (a.views || 0));
  return copy; // "recentes": a API já devolve os mais novos no topo
}

function PortfoliosPage({ searchValue }) {
  const [activeFilter, setActiveFilter] = useState('Todos');
  const [sort, setSort] = useState('recentes');
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;
    setLoading(true);
    fetchPortfolios({ categoria: activeFilter, busca: searchValue })
      .then(data => {
        if (isCurrent) {
          setPortfolios(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isCurrent) setLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [activeFilter, searchValue]);

  const filtered = useMemo(() => sortList(portfolios, sort), [portfolios, sort]);

  return (
    <div className="page-container">
      <header className="page-head">
        <div>
          <p className="eyebrow anim-up">Galeria da comunidade</p>
          <h1 className="display page-title anim-up" style={{ '--i': 1 }}>
            <span className="light">Explorar</span> <span className="bold">portfólios</span>
          </h1>
          <p className="page-lead anim-up" style={{ '--i': 2 }}>
            Trabalhos publicados por estudantes — de tecnologia a pesquisa, design e inovação.
          </p>
        </div>
        <div className="page-head-side anim-up" style={{ '--i': 3 }}>
          <span className="count-pill" aria-live="polite">
            <strong>{loading ? '–' : filtered.length}</strong> portfólios ativos
          </span>
          <Link to="/criar" className="btn btn--sun">
            <Icon name="plus" size={16} stroke={2.4} /> Criar o meu
          </Link>
        </div>
      </header>

      {/* ── Filtros ── */}
      <div className="filters" role="toolbar" aria-label="Filtros do catálogo">
        <div className="filters-chips">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              id={`filter-${cat.toLowerCase().replace(/\s+/g, '-')}`}
              type="button"
              className={`chip filter-chip${activeFilter === cat ? ' is-active' : ''}`}
              aria-pressed={activeFilter === cat}
              onClick={() => setActiveFilter(cat)}
              style={cat !== 'Todos' ? { '--dot': categoryMeta(cat).accent } : undefined}
            >
              {cat !== 'Todos' && <i className="chip-dot" aria-hidden="true" />}
              {cat}
            </button>
          ))}
        </div>
        <div className="filters-sort">
          <label htmlFor="btn-ordenar" className="sr-only">Ordenar por</label>
          <Icon name="sort" size={16} />
          <select id="btn-ordenar" className="select select--sm" value={sort} onChange={e => setSort(e.target.value)}>
            {SORTS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
      </div>

      {searchValue && (
        <p className="search-note">Resultados para <strong>“{searchValue}”</strong></p>
      )}

      {/* ── Grid ── */}
      {loading ? (
        <div className="portfolio-grid" aria-busy="true" aria-label="Carregando catálogo">
          {[0, 1, 2, 3, 4, 5].map(i => (
            <div key={i} className={`pcard-skeleton${i === 0 ? ' pcard-skeleton--feature' : ''}`}>
              <div className="skeleton pcard-skeleton-media" />
              <div className="skeleton pcard-skeleton-line" />
              <div className="skeleton pcard-skeleton-line short" />
            </div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="portfolio-grid portfolio-grid--gallery">
          {filtered.map((p, i) => (
            <PortfolioCard
              key={p.id}
              portfolio={p}
              index={i}
              variant={filtered.length > 4 && (i === 0 || i % 7 === 5) ? 'feature' : 'default'}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Nenhum portfólio encontrado"
          text="Tente outra categoria ou faça uma busca diferente."
          action={<button type="button" className="btn btn--ghost" onClick={() => setActiveFilter('Todos')}>Limpar filtros</button>}
        />
      )}
    </div>
  );
}

export default PortfoliosPage;
