import React, { useEffect, useRef } from 'react';
import katex from 'katex';

interface LatexInlineProps {
  math: string;
  displayMode?: boolean;
}

const LatexNode: React.FC<LatexInlineProps> = ({ math, displayMode = false }) => {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    katex.render(math, containerRef.current, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  }, [math, displayMode]);

  return (
    <span
      ref={containerRef}
      className={displayMode ? 'block my-2 text-center' : 'inline-block align-baseline mx-0.5'}
    />
  );
};

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Renders mixed prose and LaTeX math delimited by $...$ (inline) or $$...$$ (display).
 */
export const MathText: React.FC<MathTextProps> = ({ text, className }) => {
  const tokens: Array<{ type: 'text' | 'inline' | 'display'; value: string }> = [];
  const regex = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      tokens.push({ type: 'text', value: text.slice(lastIdx, match.index) });
    }
    if (match[1] !== undefined) {
      tokens.push({ type: 'display', value: match[1].trim() });
    } else if (match[2] !== undefined) {
      tokens.push({ type: 'inline', value: match[2].trim() });
    }
    lastIdx = regex.lastIndex;
  }

  if (lastIdx < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIdx) });
  }

  return (
    <span className={className}>
      {tokens.map((tok, i) => {
        if (tok.type === 'text') {
          return <React.Fragment key={i}>{tok.value}</React.Fragment>;
        }
        return <LatexNode key={i} math={tok.value} displayMode={tok.type === 'display'} />;
      })}
    </span>
  );
};

/**
 * Converts LaTeX math strings into clean Latin-1 / WinAnsi text safe for jsPDF Helvetica rendering.
 */
export function latexToPdfText(raw: string): string {
  let out = raw.replace(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g, (_m, disp: string | undefined, inl: string | undefined) => {
    let expr = (disp ?? inl ?? '').trim();

    // Handle nested or simple \frac{a}{b}
    for (let pass = 0; pass < 3; pass++) {
      expr = expr.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)');
    }
    // Simplify single-token fractions like (12)/(x) -> 12/x
    expr = expr.replace(/\(([a-zA-Z0-9]+)\)\/\(([a-zA-Z0-9]+)\)/g, '$1/$2');

    // Handle \sqrt{...}
    expr = expr.replace(/\\sqrt\{([^{}]+)\}/g, 'sqrt($1)');
    // Handle \mathrm{...} or \text{...}
    expr = expr.replace(/\\(?:mathrm|text)\{([^{}]+)\}/g, '$1');

    // Common math symbols -> Latin-1 / ASCII safe
    expr = expr
      .replace(/\\cdot/g, '*')
      .replace(/\\times/g, 'x')
      .replace(/\\div/g, '/')
      .replace(/\\le/g, '<=')
      .replace(/\\ge/g, '>=')
      .replace(/\\ne/g, '!=')
      .replace(/\\approx/g, '~')
      .replace(/\\angle\s*/g, 'angle ')
      .replace(/\\triangle\s*/g, 'triangle ')
      .replace(/\^\{\\circ\}/g, '°')
      .replace(/\^\\circ/g, '°')
      .replace(/\\circ/g, '°')
      .replace(/\^\{([^{}]+)\}/g, '^$1')
      .replace(/\_\{([^{}]+)\}/g, '_$1')
      .replace(/\\left\(/g, '(')
      .replace(/\\right\)/g, ')')
      .replace(/\s+/g, ' ')
      .trim();

    return expr;
  });

  // Replace non-WinAnsi Unicode characters just in case
  out = out
    .replace(/−/g, '-')
    .replace(/–/g, '-')
    .replace(/—/g, '-')
    .replace(/×/g, 'x')
    .replace(/÷/g, '/')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/√/g, 'sqrt')
    .replace(/∠/g, 'angle ')
    .replace(/△/g, 'triangle ')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/’/g, "'")
    .replace(/“|”/g, '"');

  return out;
}
