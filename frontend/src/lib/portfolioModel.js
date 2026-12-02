// Modelo de dados dos portfólios + utilitários compartilhados.
// Tudo aqui trabalha com os dados REAIS preenchidos pelo estudante (ou vindos da API).

export const CATEGORY_META = {
  'Tecnologia': { key: 'tech', accent: 'var(--blue)', soft: 'rgba(36,85,255,0.18)', label: 'Tecnologia', cover: '/p1.svg' },
  'Pesquisa acadêmica': { key: 'research', accent: 'var(--yellow)', soft: 'rgba(255,201,40,0.16)', label: 'Pesquisa', cover: '/p2.svg' },
  'Design': { key: 'design', accent: 'var(--magenta)', soft: 'rgba(236,75,190,0.18)', label: 'Design', cover: '/p3.svg' },
  'Inovação': { key: 'innovation', accent: 'var(--orange)', soft: 'rgba(255,87,45,0.18)', label: 'Inovação', cover: '/p4.svg' },
};

export function categoryMeta(category) {
  return CATEGORY_META[category] || CATEGORY_META['Tecnologia'];
}

export const DEFAULT_SKILLS = {
  'Tecnologia': ['Lógica de Programação', 'Resolução de Problemas', 'Versionamento (Git)', 'Trabalho em Equipe'],
  'Pesquisa acadêmica': ['Pesquisa Científica', 'Análise de Dados', 'Escrita Acadêmica', 'Pensamento Crítico'],
  'Design': ['Design Visual', 'Prototipação', 'Criatividade', 'Comunicação'],
  'Inovação': ['Empreendedorismo', 'Visão de Negócio', 'Liderança', 'Impacto Social'],
};

/* ---------- Templates ---------- */
export const LEGACY_TEMPLATE_MAP = {
  'webnode-blue': 'academic',
  'clean-minimal': 'minimal',
  'creative-gradient': 'gradient',
  'dark-cyber': 'tech',
};

const TEMPLATE_BY_CATEGORY = {
  'Tecnologia': 'tech',
  'Pesquisa acadêmica': 'academic',
  'Design': 'gradient',
  'Inovação': 'brutalist',
};

export const VALID_TEMPLATES = ['editorial', 'gradient', 'minimal', 'tech', 'brutalist', 'academic'];

export function resolveTemplateId(templateId, category) {
  if (VALID_TEMPLATES.includes(templateId)) return templateId;
  if (LEGACY_TEMPLATE_MAP[templateId]) return LEGACY_TEMPLATE_MAP[templateId];
  return TEMPLATE_BY_CATEGORY[category] || 'editorial';
}

/* ---------- Texto ---------- */
function splitParagraphs(text) {
  return String(text || '')
    .split(/\n{1,}/)
    .map(s => s.trim())
    .filter(Boolean);
}

function firstSentence(text) {
  const t = String(text || '').trim();
  if (!t) return '';
  const m = t.match(/^(.{20,160}?[.!?])(\s|$)/);
  return m ? m[1] : t.length > 160 ? `${t.slice(0, 157).trim()}…` : t;
}

export function initialsOf(name) {
  return String(name || '')
    .split(' ').filter(Boolean).map(n => n[0]).slice(0, 2).join('').toUpperCase() || 'TP';
}

/**
 * Converte qualquer portfólio (local, backend ou catálogo) em um modelo único,
 * consumido por todos os templates.
 *   raw    -> objeto vindo de api.js
 *   opts   -> { user, url, related, placeholders }
 */
export function normalizePortfolio(raw = {}, opts = {}) {
  const { user = null, url = '', related = [], placeholders = false } = opts;
  const a = raw.author || null;
  const own = !a && user ? user : null;
  const person = a || own || {};

  const title = (raw.title || '').trim() || (placeholders ? 'Título do seu portfólio' : 'Portfólio sem título');
  const description = (raw.description || '').trim();
  const subtitleRaw = (raw.subtitle || '').trim();
  const subtitle = subtitleRaw || (description ? firstSentence(description) : '') ||
    (placeholders ? 'Seu slogan de impacto aparece aqui.' : '');
  const aboutText = description && description !== subtitleRaw ? description : '';
  const paragraphs = splitParagraphs(aboutText || (placeholders ? 'Descreva seus objetivos, as tecnologias utilizadas, os desafios superados e o impacto do projeto.' : ''));

  const category = raw.category || 'Tecnologia';
  const skillsList = Array.isArray(raw.skills) && raw.skills.length
    ? raw.skills
    : (placeholders ? [] : DEFAULT_SKILLS[category] || DEFAULT_SKILLS['Tecnologia']);

  const institution = (raw.institution || person.instituicao || '').trim();
  const authorName = (person.nome || '').trim() || (placeholders ? 'Seu Nome' : 'Estudante TechPortfolio');

  const education = [
    person.curso && { label: 'Curso', value: person.curso },
    person.anoSerie && { label: 'Ano / Série', value: person.anoSerie },
    institution && { label: 'Instituição', value: institution },
    person.cidade && { label: 'Cidade', value: person.cidade },
  ].filter(Boolean);

  const created = raw.criadoEm ? new Date(raw.criadoEm) : null;
  const year = raw.year || (created && !Number.isNaN(created.getTime()) ? String(created.getFullYear()) : '');

  const facts = [
    { label: 'Categoria', value: category },
    raw.type && { label: 'Formato', value: raw.type },
    institution && { label: 'Instituição', value: institution },
    year && { label: 'Ano', value: String(year) },
  ].filter(Boolean);

  return {
    id: raw.id,
    title,
    subtitle,
    paragraphs,
    description: aboutText,
    category,
    categoryKey: categoryMeta(category).key,
    type: raw.type || '',
    thumb: raw.thumb || categoryMeta(category).cover,
    skills: skillsList,
    institution,
    year: year ? String(year) : '',
    facts,
    education,
    author: {
      name: authorName,
      handle: person.username ? `@${person.username}` : '',
      initials: initialsOf(authorName),
      bio: person.bio || '',
      email: raw.showEmail ? (person.email || '') : '',
    },
    likes: raw.likes ?? 0,
    views: raw.views ?? 0,
    createdAt: created && !Number.isNaN(created.getTime())
      ? created.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
      : '',
    templateId: resolveTemplateId(raw.templateId, category),
    related: (related || []).slice(0, 3),
    url,
    placeholders,
  };
}

/* ---------- Metadados dos 6 templates ---------- */
export const TEMPLATES = [
  {
    id: 'editorial',
    name: 'Editorial Experimental',
    tag: 'Autoral',
    desc: 'Fundo escuro, tipografia serifada expressiva e formas abstratas em cores vibrantes.',
    fonts: 'Instrument Serif + Bricolage',
    palette: ['#08090D', '#2455FF', '#FF572D', '#FFC928'],
    ideal: 'Design, artes e projetos autorais',
  },
  {
    id: 'gradient',
    name: 'Gradient Creative',
    tag: 'Atmosférico',
    desc: 'Gradientes desfocados, vidro fosco e cards sobrepostos com profundidade.',
    fonts: 'Bricolage Grotesque',
    palette: ['#0B0716', '#873CFF', '#EC4BBE', '#27D3F5'],
    ideal: 'UI/UX, produto e apresentações',
  },
  {
    id: 'minimal',
    name: 'Minimalista Premium',
    tag: 'Elegante',
    desc: 'Fundo claro, tipografia sofisticada, espaços amplos e organização refinada.',
    fonts: 'Fraunces + Manrope',
    palette: ['#FAF8F4', '#1A1A1F', '#B8860B', '#D9D4C7'],
    ideal: 'Currículo visual e trabalhos autorais',
  },
  {
    id: 'tech',
    name: 'Digital Tech',
    tag: 'Código',
    desc: 'Estética tecnológica com grid, elementos geométricos e detalhes em azul elétrico.',
    fonts: 'Space Grotesk + JetBrains Mono',
    palette: ['#060912', '#2455FF', '#27D3F5', '#E6ECFF'],
    ideal: 'Desenvolvimento, dados e sistemas',
  },
  {
    id: 'brutalist',
    name: 'Brutalist Art',
    tag: 'Ousado',
    desc: 'Títulos enormes, contrastes fortes, bordas pretas e elementos gráficos experimentais.',
    fonts: 'Archivo + Space Mono',
    palette: ['#F2EFE4', '#08090D', '#FF572D', '#FFC928'],
    ideal: 'Inovação, startups e projetos ousados',
  },
  {
    id: 'academic',
    name: 'Academic Modern',
    tag: 'Científico',
    desc: 'Estrutura organizada e contemporânea, com resumo, palavras-chave e seções numeradas.',
    fonts: 'Newsreader + Manrope',
    palette: ['#FFFFFF', '#14213D', '#2455FF', '#EEF1F8'],
    ideal: 'Pesquisas, TCC e trabalhos acadêmicos',
  },
];

export function getTemplate(id) {
  return TEMPLATES.find(t => t.id === id) || TEMPLATES[0];
}
