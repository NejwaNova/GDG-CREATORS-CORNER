import { Terminal } from 'lucide-react';
import { getThemeMeta } from '../themes';
import type { ThemeId } from '../types';

interface TerminalQuestionBarProps {
  index: number;
  question: string;
  theme: ThemeId;
}

export function TerminalQuestionBar({ index, question, theme }: TerminalQuestionBarProps) {
  const themeMeta = getThemeMeta(theme);
  const qNum = String(index + 1).padStart(2, '0');

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0D1117] shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-800/90 bg-[#161B22] px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
          <span className="ml-2 font-mono text-[11px] font-medium text-slate-400">
            community-voices // q{qNum}
          </span>
        </div>
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: themeMeta.accentHex }}
          title={themeMeta.label}
        />
      </div>

      <div className="flex items-start gap-2.5 px-3.5 py-3.5 sm:gap-3 sm:px-5 sm:py-4">
        <span className="mt-0.5 flex shrink-0 items-center gap-1 font-mono text-xs font-semibold text-emerald-400">
          <Terminal className="h-3.5 w-3.5" />
          <span>$</span>
        </span>
        <p className="min-w-0 break-words font-mono text-xs leading-relaxed font-medium text-slate-100 sm:text-[15px]">
          {question}
        </p>
      </div>
    </div>
  );
}

