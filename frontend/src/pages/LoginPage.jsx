import { useState } from 'react';
import { useNavigate } from '../router';
import { useAuth } from '../context/AuthContext';
import { resetPassword } from '../services/api';
import { Mosaic, Orbs } from '../components/Art';
import { LogoMark } from '../components/Logo';
import Icon from '../components/Icon';

const FEATURES = [
  { icon: 'sparkle', title: '6 estilos de verdade', text: 'Do editorial escuro ao acadêmico — cada um com identidade própria.' },
  { icon: 'link', title: 'Link único', text: 'Compartilhe no currículo, WhatsApp e LinkedIn.' },
  { icon: 'download', title: 'PDF em um clique', text: 'Leve seu portfólio impresso para qualquer seleção.' },
];

const TICKER = ['Projetos', 'Pesquisas', 'Design', 'Inovação', 'Tecnologia', 'Conquistas', 'Ideias'];

function PasswordField({ id, label, value, onChange, placeholder, show, onToggle, autoComplete, required, hint }) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          className="input"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required={required}
        />
        <button type="button" className="input-action" onClick={onToggle} aria-label={show ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={show}>
          <Icon name={show ? 'eyeOff' : 'eye'} size={18} />
        </button>
      </div>
      {hint && <span className="field-hint">{hint}</span>}
    </div>
  );
}

function LoginPage() {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'cadastro' | 'recuperar'
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Password reset fields
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  function changeMode(newMode) {
    setMode(newMode);
    setErrorMessage('');
    setSuccessMessage('');
  }

  function openForgotPassword() {
    setResetEmail(loginEmail || '');
    setNewPassword('');
    setConfirmPassword('');
    changeMode('recuperar');
  }

  async function handleLogin(e) {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setErrorMessage('Por favor, informe seu e-mail e sua senha.');
      return;
    }
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await login(loginEmail, loginPassword);
      navigate('/usuario');
    } catch (err) {
      setErrorMessage(err.message || 'Erro ao realizar login');
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) {
      setErrorMessage('Nome, e-mail e senha são obrigatórios para cadastro.');
      return;
    }
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await register(regName, regEmail, regPassword);
      setLoginEmail(regEmail);
      setLoginPassword('');
      setRegName('');
      setRegEmail('');
      setRegPassword('');
      setMode('login');
      setSuccessMessage('Cadastro realizado com sucesso! Agora é só entrar.');
    } catch (err) {
      setErrorMessage(err.message || 'Erro ao realizar cadastro');
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    if (!resetEmail.trim()) {
      setErrorMessage('Por favor, informe seu e-mail cadastrado.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setErrorMessage('A nova senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('As senhas digitadas não coincidem.');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const res = await resetPassword(resetEmail, newPassword);
      setLoginEmail(resetEmail);
      setLoginPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setMode('login');
      setSuccessMessage(res.mensagem || 'Senha redefinida com sucesso! Você já pode entrar com sua nova senha.');
    } catch (err) {
      setErrorMessage(err.message || 'Erro ao redefinir senha.');
    } finally {
      setLoading(false);
    }
  }

  const toggle = () => setShowPassword(v => !v);

  return (
    <div className="auth-page">
      {/* ── Palco visual ── */}
      <section className="auth-stage" aria-hidden="false">
        <Orbs variant="aurora" className="auth-orbs" />
        <Mosaic className="auth-mosaic" />

        <div className="auth-stage-top">
          <div className="auth-brand">
            <LogoMark size={44} />
            <span className="logo-word">Tech<span>Portfolio</span></span>
          </div>
        </div>

        <div className="auth-stage-copy">
          <p className="eyebrow anim-up" style={{ '--i': 0 }}>Para estudantes do Ensino Médio e Técnico</p>
          <h1 className="display auth-headline anim-up" style={{ '--i': 1 }}>
            <span className="light">Seu talento</span><br />
            <span className="bold">merece <em>palco.</em></span>
          </h1>
          <p className="auth-lead anim-up" style={{ '--i': 2 }}>
            Monte um portfólio com cara de estúdio, mesmo sem experiência profissional.
            Mostre projetos, pesquisas e habilidades em um só lugar.
          </p>

          <ul className="auth-features">
            {FEATURES.map((f, i) => (
              <li key={f.title} className="anim-up" style={{ '--i': 3 + i }}>
                <span className="auth-feature-icon"><Icon name={f.icon} size={18} /></span>
                <span><strong>{f.title}</strong><small>{f.text}</small></span>
              </li>
            ))}
          </ul>
        </div>

        <div className="auth-ticker" aria-hidden="true">
          <div className="auth-ticker-track">
            {[...TICKER, ...TICKER, ...TICKER].map((t, i) => <span key={i}>{t}<i /></span>)}
          </div>
        </div>
      </section>

      {/* ── Painel do formulário ── */}
      <section className="auth-panel on-paper">
        <div className="auth-panel-inner">
          <div className="auth-mobile-brand">
            <LogoMark size={40} />
            <span className="logo-word logo-word--dark">Tech<span>Portfolio</span></span>
          </div>

          <h2 className="auth-heading" key={mode}>
            {mode === 'login'
              ? <>Bem-vindo <em>de volta.</em></>
              : mode === 'cadastro'
              ? <>Crie sua <em>conta.</em></>
              : <>Recuperar <em>senha.</em></>}
          </h2>
          <p className="auth-subheading">
            {mode === 'login'
              ? 'Entre com seu e-mail e sua senha.'
              : mode === 'cadastro'
              ? 'Leva menos de um minuto.'
              : 'Informe seu e-mail e crie uma nova senha de acesso.'}
          </p>

          <div className="auth-messages" aria-live="polite">
            {errorMessage && (
              <div id="login-error-msg" role="alert" className="alert alert--error">
                <Icon name="close" size={18} /> <span>{errorMessage}</span>
              </div>
            )}
            {successMessage && (
              <div id="login-success-msg" role="status" className="alert alert--ok">
                <Icon name="check" size={18} /> <span>{successMessage}</span>
              </div>
            )}
          </div>

          {/* ── FORMULÁRIO DE LOGIN ── */}
          {mode === 'login' && (
            <form id="login-form" onSubmit={handleLogin} className="auth-form" noValidate>
              <div className="field">
                <label className="field-label" htmlFor="login-email">E-mail</label>
                <input
                  id="login-email"
                  type="email"
                  className="input"
                  placeholder="seu.email@exemplo.com"
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>

              <div className="field">
                <div className="field-row">
                  <label className="field-label" htmlFor="login-password">Senha</label>
                  <button type="button" className="text-link" id="btn-forgot-password" onClick={openForgotPassword}>
                    Esqueceu a senha?
                  </button>
                </div>
                <div className="input-wrap">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="input"
                    placeholder="••••••••••••"
                    value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                  <button type="button" className="input-action" onClick={toggle} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} aria-pressed={showPassword}>
                    <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
                  </button>
                </div>
              </div>

              <button id="btn-login" type="submit" className={`btn btn--primary btn--lg btn--block${loading ? ' is-loading' : ''}`} disabled={loading}>
                {loading ? <><span className="spinner" /> Entrando…</> : <>Entrar na plataforma <Icon name="arrowRight" size={18} className="btn-arrow" /></>}
              </button>

              <p className="auth-switch">
                Ainda não tem conta?{' '}
                <button type="button" id="btn-ir-cadastro" className="text-link" onClick={() => changeMode('cadastro')}>
                  Cadastre-se grátis
                </button>
              </p>
            </form>
          )}

          {/* ── FORMULÁRIO DE CADASTRO ── */}
          {mode === 'cadastro' && (
            <form id="register-form" onSubmit={handleRegister} className="auth-form" noValidate>
              <div className="field">
                <label className="field-label" htmlFor="reg-name">Nome completo</label>
                <input id="reg-name" type="text" className="input" placeholder="Maria Silva" value={regName} onChange={e => setRegName(e.target.value)} autoComplete="name" />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="reg-email">E-mail</label>
                <input id="reg-email" type="email" className="input" placeholder="maria.silva@exemplo.com" value={regEmail} onChange={e => setRegEmail(e.target.value)} autoComplete="email" />
              </div>
              <PasswordField
                id="reg-password" label="Criar senha" value={regPassword} onChange={e => setRegPassword(e.target.value)}
                placeholder="Mínimo de 6 caracteres" show={showPassword} onToggle={toggle} autoComplete="new-password"
              />
              <button id="btn-register" type="submit" className={`btn btn--primary btn--lg btn--block${loading ? ' is-loading' : ''}`} disabled={loading}>
                {loading ? <><span className="spinner" /> Cadastrando…</> : <>Criar minha conta grátis <Icon name="arrowRight" size={18} className="btn-arrow" /></>}
              </button>
              <p className="auth-switch">
                Já tem conta?{' '}
                <button type="button" id="btn-ir-login" className="text-link" onClick={() => changeMode('login')}>Entrar</button>
              </p>
            </form>
          )}

          {/* ── FORMULÁRIO DE RECUPERAÇÃO / ESQUECI A SENHA ── */}
          {mode === 'recuperar' && (
            <form id="forgot-password-form" onSubmit={handleResetPassword} className="auth-form" noValidate>
              <div className="field">
                <label className="field-label" htmlFor="reset-email">E-mail cadastrado</label>
                <input id="reset-email" type="email" className="input" placeholder="seu.email@exemplo.com" value={resetEmail} onChange={e => setResetEmail(e.target.value)} required autoComplete="email" />
              </div>
              <PasswordField
                id="new-password" label="Nova senha" value={newPassword} onChange={e => setNewPassword(e.target.value)}
                placeholder="Mínimo de 6 caracteres" show={showPassword} onToggle={toggle} autoComplete="new-password" required
              />
              <PasswordField
                id="confirm-password" label="Confirmar nova senha" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Digite novamente a nova senha" show={showPassword} onToggle={toggle} autoComplete="new-password" required
              />
              <button id="btn-reset-password" type="submit" className={`btn btn--primary btn--lg btn--block${loading ? ' is-loading' : ''}`} disabled={loading}>
                {loading ? <><span className="spinner" /> Redefinindo…</> : <>Redefinir minha senha <Icon name="arrowRight" size={18} className="btn-arrow" /></>}
              </button>
              <p className="auth-switch">
                Lembrou a senha?{' '}
                <button type="button" id="btn-voltar-login" className="text-link" onClick={() => changeMode('login')}>Voltar para o login</button>
              </p>
            </form>
          )}

          <ul className="auth-trust">
            <li><Icon name="check" size={14} stroke={2.4} /> Seguro</li>
            <li><Icon name="check" size={14} stroke={2.4} /> Gratuito</li>
            <li><Icon name="check" size={14} stroke={2.4} /> Funciona no celular</li>
          </ul>
        </div>
      </section>
    </div>
  );
}

export default LoginPage;
