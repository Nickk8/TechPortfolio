import { useNavigate, Link } from '../router';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';
import { LogoMark } from './Logo';

// Edite aqui os dados de contato exibidos no rodapé.
const CONTACT_EMAIL = '[SEU E-MAIL]';
const CONTACT_PHONE = '[SEU TELEFONE]';

function Footer() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <footer className="app-footer">
      <div className="footer-glow" aria-hidden="true" />
      <div className="footer-container">
        <div className="footer-brand">
          <div className="footer-brand-row">
            <LogoMark size={44} />
            <div>
              <div className="footer-brand-name">TechPortfolio</div>
              <div className="footer-brand-sub">Seu trabalho merece um palco.</div>
            </div>
          </div>
          <Link to="/criar" className="btn btn--light btn--sm">
            Criar portfólio <Icon name="arrowRight" size={16} className="btn-arrow" />
          </Link>
        </div>

        <nav className="footer-col" aria-label="Plataforma">
          <h4 className="footer-col-title">Plataforma</h4>
          <Link to="/criar" className="footer-link">Criar portfólio</Link>
          <Link to="/portfolios" className="footer-link">Explorar galeria</Link>
          <Link to="/inicio" className="footer-link">Como funciona</Link>
          <a href="/inicio#faq" className="footer-link">Ajuda</a>
        </nav>

        <div className="footer-col">
          <h4 className="footer-col-title">Contato</h4>
          <p className="footer-col-desc">{CONTACT_EMAIL}</p>
          <p className="footer-col-desc">{CONTACT_PHONE}</p>
        </div>

        <div className="footer-col footer-socials-col">
          <h4 className="footer-col-title">Redes sociais</h4>
          <div className="footer-social-chips">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-chip">Instagram <Icon name="arrowUpRight" size={13} /></a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-chip">LinkedIn <Icon name="arrowUpRight" size={13} /></a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="social-chip">GitHub <Icon name="arrowUpRight" size={13} /></a>
          </div>
        </div>

        <div className="footer-logout-col">
          <button type="button" id="footer-btn-sair" className="btn btn--ghost btn--sm" onClick={handleLogout}>
            <Icon name="logout" size={16} /> Sair
          </button>
        </div>
      </div>

      <div className="footer-wordmark" aria-hidden="true">TechPortfolio</div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} TechPortfolio</span>
        <span>Feito para estudantes que constroem o futuro.</span>
      </div>
    </footer>
  );
}

export default Footer;
