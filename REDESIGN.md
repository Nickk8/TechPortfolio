# TechPortfolio — Reformulação visual

Esta é uma **cópia evoluída** do projeto original (a versão funcional continua intacta no seu zip/branch de origem).
Arquitetura, autenticação, endpoints da API, roteador SPA próprio e regras de negócio foram preservados.

## O que mudou

| Área | Mudança |
| :-- | :-- |
| Design system (`frontend/src/index.css`) | Tokens de cor, gradientes, tipografia, formas, sombras, movimento; botões, campos, chips, alertas, skeleton, animações |
| Estilos por tela (`frontend/src/styles/`) | `shell.css` (layout, trilho lateral, topbar, rodapé), `auth.css`, `home.css`, `catalog.css` (cards + perfil), `wizard.css`, `public.css`, `templates.css` — todos importados por `App.css` |
| Login / cadastro / recuperação | Palco editorial escuro + painel claro de formulário; lógica de autenticação idêntica |
| Início | Hero com saudação, números reais, áreas em bento, vitrine de templates, passo a passo, FAQ |
| Catálogo | Grid assimétrico, filtros, ordenação, skeleton e estado vazio |
| Assistente (`CriarPage.jsx`) | 4 etapas com indicador de progresso, habilidades livres, ano, e-mail opcional, **escolha de template com miniaturas reais dos seus dados**, prévia ao vivo, upload de capa redimensionado |
| Página pública (`PortfolioDetalhePage.jsx`) | Renderiza o portfólio pelo template escolhido; dock com curtir, copiar link, WhatsApp, LinkedIn e PDF; `?print=1` abre o PDF |
| Perfil | Banner, avatar, dados acadêmicos, habilidades agregadas, portfólios |
| Navegação | Trilho flutuante (desktop) e barra inferior (celular) |

## Templates (`frontend/src/components/templates/`)

`editorial` · `gradient` · `minimal` · `tech` · `brutalist` · `academic`

Cada um tem estrutura de seções, tipografia e paleta próprias e consome o mesmo modelo
(`normalizePortfolio` em `src/lib/portfolioModel.js`), alimentado pelos dados reais do estudante.
Portfólios antigos (`webnode-blue`, `clean-minimal`, `creative-gradient`, `dark-cyber`) são mapeados
automaticamente para os novos templates. Para criar um novo: componente em `templates/`, entrada em `TEMPLATES` e `VALID_TEMPLATES`, e estilos em `styles/templates.css`.

## Mudanças pontuais fora do visual

- `backend/src/app.js`: aceita e devolve campos opcionais (`skills`, `templateId`, `subtitulo`, `instituicao`, `ano`, `autor`, `exibirEmail`). Nenhum endpoint foi alterado ou removido.
- `frontend/src/services/api.js`: envia/lê esses campos opcionais; o fallback local continua funcionando.
- Na página pública, o autor agora é o do portfólio (antes aparecia o usuário logado).

## Rodando

```bash
cd backend && npm install && npm start      # http://localhost:3000
cd frontend && npm install && npm run dev   # http://localhost:5173
```

As fontes (Instrument Serif, Bricolage Grotesque, Fraunces, Manrope, Space Grotesk, JetBrains Mono, Archivo, Space Mono, Newsreader) vêm do Google Fonts via `index.html`; sem internet a interface usa fontes do sistema.

## Edição de perfil (atualização)

- O cadastro **não assume mais** ano/série (antes gravava "1º Ano"), cidade ("Brasil") nem bio. Esses campos começam vazios.
- Na tela de perfil, o botão **Editar perfil** abre um formulário para instituição, curso, ano/série (livre, com sugestões), cidade e bio. Campos vazios mostram "+ Adicionar".
- Novo endpoint `PUT /api/auth/perfil` (autenticado por token). Sem API, a alteração fica salva no navegador.
- Portfólios do próprio usuário passam a exibir o perfil atualizado na página pública.
