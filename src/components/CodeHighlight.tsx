import React, { useMemo } from 'react';
import type { WpfFileLanguage } from '../wpf-project';

interface Token {
  text: string;
  className: string;
}

const CSHARP_KEYWORDS = new Set([
  'using', 'namespace', 'public', 'private', 'protected', 'internal', 'sealed', 'abstract',
  'static', 'readonly', 'class', 'struct', 'interface', 'enum', 'record', 'void', 'bool',
  'int', 'uint', 'short', 'ushort', 'long', 'double', 'float', 'string', 'object', 'var',
  'new', 'return', 'if', 'else', 'switch', 'case', 'default', 'for', 'foreach', 'in',
  'while', 'try', 'catch', 'finally', 'throw', 'null', 'true', 'false', 'this', 'base',
  'out', 'ref', 'params', 'is', 'as', 'not', 'and', 'or', 'init', 'get', 'set', 'event',
  'delegate', 'override', 'virtual', 'partial', 'async', 'await', 'lock', 'nameof',
]);

function tokenizeCSharpLine(line: string): Token[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('//') || trimmed.startsWith('///')) {
    return [{ text: line, className: 'text-slate-500 italic' }];
  }

  const tokens: Token[] = [];
  const regex = /(\/\/.*$)|("(?:\\.|[^"\\])*")|(\$"(?:\\.|[^"\\])*")|\b([A-Za-z_][A-Za-z0-9_]*)\b|\b(\d+(?:\.\d+)?)\b/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ text: line.slice(lastIndex, match.index), className: 'text-slate-200' });
    }

    if (match[1]) {
      tokens.push({ text: match[1], className: 'text-slate-500 italic' });
    } else if (match[2] || match[3]) {
      tokens.push({ text: match[2] || match[3], className: 'text-emerald-300' });
    } else if (match[4]) {
      const word = match[4];
      if (CSHARP_KEYWORDS.has(word)) {
        tokens.push({ text: word, className: 'text-sky-400 font-medium' });
      } else if (/^[A-Z]/.test(word)) {
        tokens.push({ text: word, className: 'text-amber-200' });
      } else {
        tokens.push({ text: word, className: 'text-slate-200' });
      }
    } else if (match[5]) {
      tokens.push({ text: match[5], className: 'text-purple-300' });
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ text: line.slice(lastIndex), className: 'text-slate-200' });
  }

  return tokens;
}

function tokenizeXmlLine(line: string): Token[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('<!--')) {
    return [{ text: line, className: 'text-slate-500 italic' }];
  }

  const tokens: Token[] = [];
  const regex = /(<\/?[\w:.-]+|\s*\/?>)|([\w:.-]+=)|("(?:\\.|[^"\\])*")/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ text: line.slice(lastIndex, match.index), className: 'text-slate-300' });
    }
    if (match[1]) {
      tokens.push({ text: match[1], className: 'text-sky-400' });
    } else if (match[2]) {
      tokens.push({ text: match[2], className: 'text-amber-200' });
    } else if (match[3]) {
      tokens.push({ text: match[3], className: 'text-emerald-300' });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ text: line.slice(lastIndex), className: 'text-slate-300' });
  }
  return tokens;
}

function tokenizeYamlLine(line: string): Token[] {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return [{ text: line, className: 'text-slate-500 italic' }];
  }
  const keyMatch = line.match(/^(\s*[\w-]+:)(\s*)(.*)$/);
  if (keyMatch) {
    return [
      { text: keyMatch[1], className: 'text-sky-400' },
      { text: keyMatch[2], className: '' },
      { text: keyMatch[3], className: 'text-emerald-300' },
    ];
  }
  return [{ text: line, className: 'text-slate-200' }];
}

function tokenizeMarkdownLine(line: string): Token[] {
  if (line.startsWith('#')) {
    return [{ text: line, className: 'text-sky-300 font-semibold' }];
  }
  if (line.trimStart().startsWith('```')) {
    return [{ text: line, className: 'text-amber-300' }];
  }
  return [{ text: line, className: 'text-slate-200' }];
}

interface CodeHighlightProps {
  code: string;
  language: WpfFileLanguage;
}

export const CodeHighlight: React.FC<CodeHighlightProps> = ({ code, language }) => {
  const lines = useMemo(() => {
    const rawLines = code.replace(/\r\n/g, '\n').split('\n');
    return rawLines.map((line) => {
      switch (language) {
        case 'csharp':
          return tokenizeCSharpLine(line);
        case 'xaml':
        case 'xml':
          return tokenizeXmlLine(line);
        case 'yaml':
          return tokenizeYamlLine(line);
        case 'markdown':
          return tokenizeMarkdownLine(line);
        default:
          return [{ text: line, className: 'text-slate-200' }];
      }
    });
  }, [code, language]);

  return (
    <pre
      dir="ltr"
      className="font-mono text-[12.5px] leading-[1.65] overflow-x-auto p-4 text-left select-text"
    >
      <table className="w-full border-collapse">
        <tbody>
          {lines.map((tokens, idx) => (
            <tr key={idx} className="hover:bg-white/[0.025]">
              <td className="pr-4 pl-1 text-right text-slate-600 select-none tabular-nums align-top w-11">
                {idx + 1}
              </td>
              <td className="whitespace-pre align-top">
                {tokens.length === 0 ? ' ' : tokens.map((tok, tIdx) => (
                  <span key={tIdx} className={tok.className}>
                    {tok.text}
                  </span>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </pre>
  );
};
