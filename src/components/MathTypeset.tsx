import React from 'react';
import { useConsilience } from '../store/ConsilienceContext';
import type { SymbolHighlightId } from '../engine/types';

export type MathNode =
  | { kind: 'sym'; label: string; symbolId?: string; highlight?: Exclude<SymbolHighlightId, null>; color?: string; italic?: boolean }
  | { kind: 'num'; value: string; color?: string }
  | { kind: 'op'; value: string; color?: string }
  | { kind: 'frac'; num: MathNode; den: MathNode }
  | { kind: 'sqrt'; inner: MathNode }
  | { kind: 'pow'; base: MathNode; exp: MathNode }
  | { kind: 'sub'; base: MathNode; sub: MathNode }
  | { kind: 'paren'; inner: MathNode }
  | { kind: 'int'; lower?: MathNode; upper?: MathNode; body: MathNode }
  | { kind: 'group'; children: MathNode[] };

export const mSym = (
  label: string,
  opts: { symbolId?: string; highlight?: Exclude<SymbolHighlightId, null>; color?: string; italic?: boolean } = {}
): MathNode => ({
  kind: 'sym',
  label,
  symbolId: opts.symbolId,
  highlight: opts.highlight,
  color: opts.color,
  italic: opts.italic ?? true,
});

export const mNum = (value: string, color?: string): MathNode => ({ kind: 'num', value, color });
export const mOp = (value: string, color?: string): MathNode => ({ kind: 'op', value, color });
export const mFrac = (num: MathNode, den: MathNode): MathNode => ({ kind: 'frac', num, den });
export const mSqrt = (inner: MathNode): MathNode => ({ kind: 'sqrt', inner });
export const mPow = (base: MathNode, exp: MathNode): MathNode => ({ kind: 'pow', base, exp });
export const mSub = (base: MathNode, sub: MathNode): MathNode => ({ kind: 'sub', base, sub });
export const mParen = (inner: MathNode): MathNode => ({ kind: 'paren', inner });
export const mGroup = (...children: MathNode[]): MathNode => ({ kind: 'group', children });
export const mInt = (body: MathNode, lower?: MathNode, upper?: MathNode): MathNode => ({
  kind: 'int',
  lower,
  upper,
  body,
});

interface MathTypesetProps {
  node: MathNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  interactive?: boolean;
  onSymbolClick?: (symbolId: string) => void;
}

export const MathTypeset: React.FC<MathTypesetProps> = ({
  node,
  size = 'md',
  interactive = true,
  onSymbolClick,
}) => {
  const { highlightedSymbol, setHighlightedSymbol, openSymbolInspector } = useConsilience();

  const renderNode = (n: MathNode, key: React.Key): React.ReactNode => {
    switch (n.kind) {
      case 'num':
        return (
          <span key={key} className="m-num" style={n.color ? { color: n.color } : undefined}>
            {n.value}
          </span>
        );
      case 'op':
        return (
          <span key={key} className="m-op" style={n.color ? { color: n.color } : undefined}>
            {n.value}
          </span>
        );
      case 'sym': {
        const isHl = Boolean(n.highlight && highlightedSymbol === n.highlight);
        const canClick = interactive && Boolean(n.symbolId);
        const style: React.CSSProperties = {
          color: n.color ?? 'var(--ink)',
          fontStyle: n.italic === false ? 'normal' : 'italic',
          ['--token-color' as string]: n.color ?? 'var(--c-sine)',
        };
        if (!interactive || (!n.symbolId && !n.highlight)) {
          return (
            <span key={key} className="m-sym-static" style={style}>
              {n.label}
            </span>
          );
        }
        return (
          <button
            key={key}
            type="button"
            className={`m-sym ${isHl ? 'is-highlighted' : ''} ${canClick ? 'is-clickable' : ''}`}
            style={style}
            onMouseEnter={() => n.highlight && setHighlightedSymbol(n.highlight)}
            onMouseLeave={() => n.highlight && setHighlightedSymbol(null)}
            onFocus={() => n.highlight && setHighlightedSymbol(n.highlight)}
            onClick={(e) => {
              e.stopPropagation();
              if (n.symbolId) {
                if (onSymbolClick) onSymbolClick(n.symbolId);
                else openSymbolInspector(n.symbolId);
              }
            }}
            title={canClick ? `Inspect ${n.label} — meaning, units, expansion` : undefined}
          >
            {n.label}
          </button>
        );
      }
      case 'frac':
        return (
          <span key={key} className="m-frac">
            <span className="m-num-row">{renderNode(n.num, `${key}-n`)}</span>
            <span className="m-bar" aria-hidden="true" />
            <span className="m-den-row">{renderNode(n.den, `${key}-d`)}</span>
          </span>
        );
      case 'sqrt':
        return (
          <span key={key} className="m-sqrt">
            <span className="m-sqrt-sign" aria-hidden="true">√</span>
            <span className="m-sqrt-body">{renderNode(n.inner, `${key}-i`)}</span>
          </span>
        );
      case 'pow':
        return (
          <span key={key} className="m-pow">
            <span className="m-base">{renderNode(n.base, `${key}-b`)}</span>
            <sup className="m-sup">{renderNode(n.exp, `${key}-e`)}</sup>
          </span>
        );
      case 'sub':
        return (
          <span key={key} className="m-sub-wrap">
            <span className="m-base">{renderNode(n.base, `${key}-b`)}</span>
            <sub className="m-sub">{renderNode(n.sub, `${key}-s`)}</sub>
          </span>
        );
      case 'paren':
        return (
          <span key={key} className="m-paren">
            <span className="m-op">(</span>
            {renderNode(n.inner, `${key}-i`)}
            <span className="m-op">)</span>
          </span>
        );
      case 'int':
        return (
          <span key={key} className="m-int-wrap">
            <span className="m-int-col">
              {n.upper && <span className="m-int-lim">{renderNode(n.upper, `${key}-u`)}</span>}
              <span className="m-int-sign" aria-hidden="true">∫</span>
              {n.lower && <span className="m-int-lim">{renderNode(n.lower, `${key}-l`)}</span>}
            </span>
            <span className="m-int-body">{renderNode(n.body, `${key}-b`)}</span>
          </span>
        );
      case 'group':
        return (
          <span key={key} className="m-group">
            {n.children.map((ch, idx) => renderNode(ch, `${key}-${idx}`))}
          </span>
        );
    }
  };

  return <span className={`math-expr math-${size}`}>{renderNode(node, 'root')}</span>;
};
