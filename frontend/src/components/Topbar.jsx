import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from '../router';
import Icon from './Icon';
import { LogoMark } from './Logo';
import { initialsOf } from '../lib/portfolioModel';

function Topbar({ searchValue, onSearchChange }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const userName = user?.nome || 'Usuário';
  const userRole = user?.papel || 'Estudante';

  // Ao buscar fora da galeria, leva a pessoa para os resultados.
  function handleSearchSubmit(e) {
    e.preventDefault();
    if (pathname !== '/portfolios') navigate('/portfolios');
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="topbar">
      <Link to="/inicio" className="topbar-brand" aria-label="TechPortfolio">
        <LogoMark size={38} />
      </Link>

      <form className="search-bar" role="search" onSubmit={handleSearchSubmit}>
        <span className="search-icon"><Icon name="search" size={18} /></span>
        <label htmlFor="search-input" className="sr-only">Buscar portfólios</label>
        <input
          id="search-input"
          type="search"
          placeholder="Buscar portfólios, temas, categorias…"
          value={searchValue || ''}
          onChange={e => onSearchChange && onSearchChange(e.target.value)}
          autoComplete="off"
        />
      </form>

      <div className="topbar-actions">
        <Link to="/criar" className="btn btn--sun btn--sm topbar-cta">
          <Icon name="plus" size={16} stroke={2.4} /> <span>Novo portfólio</span>
        </Link>

        <button id="topbar-notif-btn" type="button" className="topbar-btn notif-dot" title="Notificações" aria-label="Notificações">
          <Icon name="bell" size={19} />
        </button>

        <Link to="/usuario" id="topbar-user-badge" className="user-badge" aria-label={`Perfil de ${userName}`}>
          <span className="user-avatar-sm">{initialsOf(userName)}</span>
          <span className="user-info">
            <span className="user-name">{userName}</span>
            <span className="user-role">{userRole}</span>
          </span>
        </Link>

        <button id="topbar-btn-sair" type="button" className="topbar-btn" onClick={handleLogout} title="Sair" aria-label="Sair da conta">
          <Icon name="logout" size={19} />
        </button>
      </div>
    </header>
  );
}

export default Topbar;
