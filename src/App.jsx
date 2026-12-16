import { useState } from 'react';
import Calculator from './components/Calculator';
import HistoryPanel from './components/HistoryPanel';
import ThemeToggle from './components/ThemeToggle';
import { useCalculator } from './hooks/useCalculator';
import { useTheme } from './hooks/useTheme';

export default function App() {
  const theme = useTheme();
  const calculator = useCalculator();
  const [scientificOpen, setScientificOpen] = useState(false);

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#efeae2] text-stone-900 dark:bg-[#0c0e12] dark:text-stone-100">
      <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#e7c27a]/30 blur-3xl dark:bg-[#e0b15a]/10" />
      <div className="pointer-events-none absolute right-0 bottom-0 h-64 w-64 rounded-full bg-[#d8c3a5]/40 blur-3xl dark:bg-[#243044]/80" />

      <main className="app-main relative mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-4 py-6 sm:px-6 sm:py-10">
        <header className="app-header mb-6 flex items-center justify-between gap-4 sm:mb-8">
          <div>
            <p className="text-xs font-medium tracking-[0.22em] text-[#9a6b22] uppercase dark:text-[#e0b15a]">
              Desk calculator
            </p>
            <h1 className="mt-1 font-sans text-3xl font-semibold tracking-tight sm:text-4xl">
              Calculator
            </h1>
          </div>
          <ThemeToggle theme={theme.theme} onToggle={theme.toggleTheme} />
        </header>

        <div className="grid flex-1 items-start gap-4 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-6">
          <Calculator
            calculator={calculator}
            scientificOpen={scientificOpen}
            onToggleScientific={() => setScientificOpen((open) => !open)}
          />
          <HistoryPanel
            history={calculator.history}
            onClear={calculator.clearHistory}
            onRecall={calculator.recallHistory}
          />
        </div>
      </main>
    </div>
  );
}
