import { useState } from 'react';
import Button from './Button';

export default function ScientificPanel({ calculator, isOpen, onToggle }) {
  const [isInverse, setIsInverse] = useState(false);
  const { angleMode } = calculator;

  const keys = [
    { id: 'sqrt', label: '√', ariaLabel: 'Square root', variant: 'action', onClick: () => calculator.inputScientificFunction('sqrt') },
    { id: 'pi', label: 'π', ariaLabel: 'Pi', variant: 'action', onClick: () => calculator.inputConstant('π') },
    { id: 'power', label: '^', ariaLabel: 'Power', variant: 'operator', onClick: () => calculator.inputOperator('^') },
    { id: 'factorial', label: '!', ariaLabel: 'Factorial', variant: 'action', onClick: calculator.inputFactorial },
    {
      id: 'angle-mode',
      label: angleMode,
      ariaLabel: `Angle mode ${angleMode}. Switch to ${angleMode === 'RAD' ? 'degrees' : 'radians'}`,
      variant: 'action',
      onClick: calculator.toggleAngleMode,
    },
    {
      id: 'sin',
      label: isInverse ? 'sin⁻¹' : 'sin',
      ariaLabel: isInverse ? 'Inverse sine' : 'Sine',
      variant: 'action',
      onClick: () => calculator.inputScientificFunction(isInverse ? 'asin' : 'sin'),
    },
    {
      id: 'cos',
      label: isInverse ? 'cos⁻¹' : 'cos',
      ariaLabel: isInverse ? 'Inverse cosine' : 'Cosine',
      variant: 'action',
      onClick: () => calculator.inputScientificFunction(isInverse ? 'acos' : 'cos'),
    },
    {
      id: 'tan',
      label: isInverse ? 'tan⁻¹' : 'tan',
      ariaLabel: isInverse ? 'Inverse tangent' : 'Tangent',
      variant: 'action',
      onClick: () => calculator.inputScientificFunction(isInverse ? 'atan' : 'tan'),
    },
    {
      id: 'inverse',
      label: 'INV',
      ariaLabel: `Inverse functions ${isInverse ? 'on' : 'off'}`,
      variant: isInverse ? 'operator' : 'action',
      onClick: () => setIsInverse((current) => !current),
    },
    { id: 'e', label: 'e', ariaLabel: "Euler's number", variant: 'action', onClick: () => calculator.inputConstant('e') },
    { id: 'ln', label: 'ln', ariaLabel: 'Natural logarithm', variant: 'action', onClick: () => calculator.inputScientificFunction('ln') },
    { id: 'log', label: 'log', ariaLabel: 'Common logarithm', variant: 'action', onClick: () => calculator.inputScientificFunction('log') },
    { id: 'open-paren', label: '(', ariaLabel: 'Open parenthesis', variant: 'action', onClick: () => calculator.inputParenthesis('(') },
    { id: 'close-paren', label: ')', ariaLabel: 'Close parenthesis', variant: 'action', onClick: () => calculator.inputParenthesis(')') },
  ];

  return (
    <>
      <div className="scientific-toggle-row mt-3 flex justify-end">
        <button
          type="button"
          aria-label={`${isOpen ? 'Close' : 'Open'} scientific calculator`}
          aria-expanded={isOpen}
          aria-controls="scientific-panel"
          onClick={onToggle}
          className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold tracking-wide shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c4923a] ${
            isOpen
              ? 'border-[#c4923a]/50 bg-[#f4e4c4] text-[#8a5a12] dark:border-[#e0b15a]/40 dark:bg-[#3a2f1c] dark:text-[#f0c27a]'
              : 'border-stone-300/80 bg-white/70 text-stone-700 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-stone-200 dark:hover:bg-white/10'
          }`}
        >
          SCI <span aria-hidden="true" className={`scientific-toggle-arrow transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>⌄</span>
        </button>
      </div>

      <div
        id="scientific-panel"
        className={`scientific-panel ${isOpen ? 'is-open' : ''}`}
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className="scientific-panel-inner">
          <div className="grid grid-cols-4 gap-2 sm:gap-3" role="group" aria-label="Scientific calculator functions">
            {keys.map((key) => (
              <Button
                key={key.id}
                label={key.label}
                ariaLabel={key.ariaLabel}
                variant={key.variant}
                onClick={key.onClick}
                className="scientific-key"
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
