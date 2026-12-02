import { useElementWidth } from '../../lib/hooks';

/**
 * Mostra um conteúdo de largura fixa (ex.: template em 1280px) reduzido para caber no container.
 * Somente leitura: o conteúdo é inerte (sem foco/clique) e oculto de leitores de tela.
 */
export default function ScaledPreview({ children, baseWidth = 1280, baseHeight = 820, className = '' }) {
  const [ref, width] = useElementWidth();
  const scale = width ? width / baseWidth : 0.25;
  return (
    <div
      ref={ref}
      className={`scaled-preview ${className}`}
      style={{ height: baseHeight * scale }}
      aria-hidden="true"
    >
      <div
        className="scaled-preview-inner"
        style={{ width: baseWidth, height: baseHeight, transform: `scale(${scale})` }}
        inert
      >
        {children}
      </div>
    </div>
  );
}
