import { createHighlighterCore, type HighlighterCore, type ThemedToken } from 'shiki/core';
import { createOnigurumaEngine } from 'shiki/engine/oniguruma';
import goLang from 'shiki/langs/go.mjs';
import githubDark from 'shiki/themes/github-dark.mjs';

export type TokenKind = 'string' | 'comment' | 'code';

export interface HighlightedChar {
  /** The literal character (may be "\n" or "\t"). */
  char: string;
  /** Color (hex) from the Shiki theme — applied as inline style. */
  color: string;
  /** Token kind, used by the IDE-assist `notIn` guard. */
  kind: TokenKind;
  /** Zero-based line / column for caret math. */
  line: number;
  col: number;
}

const THEME_NAME = 'github-dark';
const LANG_NAME = 'go';

let highlighterPromise: Promise<HighlighterCore> | null = null;

function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      themes: [githubDark],
      langs: [goLang],
      engine: createOnigurumaEngine(() => import('shiki/wasm')),
    });
  }
  return highlighterPromise;
}

function classifyToken(token: ThemedToken): TokenKind {
  const explanation = token.explanation ?? [];
  for (const exp of explanation) {
    for (const scope of exp.scopes) {
      const s = scope.scopeName;
      if (s.startsWith('string') || s.includes('.string.')) return 'string';
      if (s.startsWith('comment') || s.includes('.comment.')) return 'comment';
    }
  }
  return 'code';
}

/**
 * Tokenize a Go snippet ONCE and return a flat character array with the
 * per-character color + token kind needed by the typing UI.
 */
export async function tokenizeSnippet(code: string): Promise<HighlightedChar[]> {
  const hl = await getHighlighter();
  const result = hl.codeToTokens(code, {
    lang: LANG_NAME,
    theme: THEME_NAME,
    includeExplanation: 'scopeName',
  });

  const out: HighlightedChar[] = [];
  let line = 0;
  let col = 0;

  for (let lineIdx = 0; lineIdx < result.tokens.length; lineIdx++) {
    const lineTokens = result.tokens[lineIdx];
    for (const tok of lineTokens) {
      const kind = classifyToken(tok);
      const color = tok.color ?? '#c9d1d9';
      for (const ch of tok.content) {
        out.push({ char: ch, color, kind, line, col });
        col += 1;
      }
    }
    const isLastLine = lineIdx === result.tokens.length - 1;
    if (!isLastLine || code.endsWith('\n')) {
      out.push({ char: '\n', color: '#6e7681', kind: 'code', line, col });
      line += 1;
      col = 0;
    }
  }

  return out;
}
