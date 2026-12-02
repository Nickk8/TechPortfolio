import { NavLink, Link } from '../router';
import Icon from './Icon';
import { LogoMark } from './Logo';

const ITEMS = [
  { to: '/usuario', id: 'nav-usuario', icon: 'user', label: 'Perfil' },
  { to: '/inicio', id: 'nav-inicio', icon: 'home', label: 'Início' },
  { to: '/criar', id: 'nav-criar', icon: 'plusCircle', label: 'Criar' },
  { to: '/portfolios', id: 'nav-portfolios', icon: 'grid', label: 'Galeria' },
];

// Desktop: trilho lateral flutuante · Mobile: barra de navegação inferior.
function Sidebar() {
  return (
    <aside className="sidebar">
      <Link to="/inicio" className="sidebar-logo" aria-label="TechPortfolio — ir para o início">
        <LogoMark size={44} />
      </Link>

      <nav className="sidebar-nav" aria-label="Navegação principal">
        {ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            id={item.id}
            className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}${item.to === '/criar' ? ' is-create' : ''}`}
            aria-label={item.label}
          >
            <span className="sidebar-icon"><Icon name={item.icon} size={22} /></span>
            <span className="sidebar-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <a className="sidebar-help" href="/inicio#faq" title="Ajuda e perguntas frequentes" aria-label="Ajuda">
        <Icon name="help" size={20} />
      </a>
    </aside>
  );
}

export default Sidebar;
