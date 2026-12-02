import { useRef } from 'react';
import { useReveal } from '../../lib/hooks';
import EditorialTemplate from './EditorialTemplate';
import GradientTemplate from './GradientTemplate';
import MinimalTemplate from './MinimalTemplate';
import TechTemplate from './TechTemplate';
import BrutalistTemplate from './BrutalistTemplate';
import AcademicTemplate from './AcademicTemplate';
import '../../styles/templates.css';

const MAP = {
  editorial: EditorialTemplate,
  gradient: GradientTemplate,
  minimal: MinimalTemplate,
  tech: TechTemplate,
  brutalist: BrutalistTemplate,
  academic: AcademicTemplate,
};

/**
 * Renderiza um portfólio já normalizado (normalizePortfolio) com o template escolhido.
 *  mode="full"    -> página pública (responsiva, com animações de entrada)
 *  mode="preview" -> versão estática usada em miniaturas e no assistente
 */
export default function PortfolioRenderer({ data, templateId, mode = 'full' }) {
  const ref = useRef(null);
  const full = mode === 'full';
  const Tpl = MAP[templateId || data.templateId] || EditorialTemplate;
  useReveal(ref, [templateId, data.id, full]);

  return (
    <div ref={ref} className={`tpl-root ${full ? 'is-full' : 'is-preview'}`}>
      <Tpl data={data} full={full} />
    </div>
  );
}
