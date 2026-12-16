import { useEffect, useRef } from 'react';

export function useKeyboard(handlers) {
  const handlersRef = useRef(handlers);

  useEffect(() => {
    handlersRef.current = handlers;
  });

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const { key } = event;
      const actions = handlersRef.current;

      // Focused buttons should activate through their native Enter behavior.
      if (key === 'Enter' && event.target instanceof HTMLButtonElement) return;

      if (/^[0-9]$/.test(key)) {
        event.preventDefault();
        actions.inputDigit(key);
        return;
      }

      const operators = {
        '+': '+',
        '-': '\u2212',
        '*': '\u00d7',
        x: '\u00d7',
        X: '\u00d7',
        '/': '\u00f7',
        '^': '^',
      };

      if (operators[key]) {
        event.preventDefault();
        actions.inputOperator(operators[key]);
        return;
      }

      if (key === '.' || key === ',') {
        event.preventDefault();
        actions.inputDot();
        return;
      }

      if (key === '%') {
        event.preventDefault();
        actions.inputPercent();
        return;
      }

      if (key === '(' || key === ')') {
        event.preventDefault();
        actions.inputParenthesis(key);
        return;
      }

      if (key === '!') {
        event.preventDefault();
        actions.inputFactorial();
        return;
      }

      if (key === 'Enter' || key === '=') {
        event.preventDefault();
        actions.equals();
        return;
      }

      if (key === 'Backspace' || key === 'Delete') {
        event.preventDefault();
        actions.deleteDigit();
        return;
      }

      if (key === 'Escape') {
        event.preventDefault();
        actions.clearAll();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
