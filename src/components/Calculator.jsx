import Display from './Display';
import Keypad from './Keypad';
import ScientificPanel from './ScientificPanel';
import { useKeyboard } from '../hooks/useKeyboard';

export default function Calculator({ calculator, scientificOpen, onToggleScientific }) {
  useKeyboard(calculator);

  return (
    <section className="calculator-shell rounded-[28px] border border-stone-200/80 bg-white/85 p-4 shadow-[0_24px_60px_-30px_rgba(60,40,10,0.45)] backdrop-blur sm:p-6 dark:border-white/10 dark:bg-[#161b24]/90 dark:shadow-[0_24px_70px_-32px_rgba(0,0,0,0.8)]">
      <Display
        expression={calculator.displayExpression}
        result={calculator.displayResult}
        isError={calculator.isError}
      />
      <ScientificPanel
        calculator={calculator}
        isOpen={scientificOpen}
        onToggle={onToggleScientific}
      />
      <div className="keypad-wrap mt-4 sm:mt-5">
        <Keypad calculator={calculator} />
      </div>
      <p className="calculator-hint mt-4 text-center text-xs tracking-wide text-stone-500 dark:text-stone-500">
        Keyboard ready · Enter equals · Esc clears
      </p>
    </section>
  );
}
