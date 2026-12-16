import { useCallback, useMemo, useState } from 'react';
import {
  evaluate,
  formatDisplay,
  formatPlain,
  previewExpression,
} from '../utils/calculate';
import {
  appendDigit,
  appendDot,
  appendOperator,
  appendPercent,
  deleteLast,
  expressionToEvaluate,
  toggleSign,
} from '../utils/expression';

const HISTORY_LIMIT = 50;

export function useCalculator() {
  const [expression, setExpression] = useState('');
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [history, setHistory] = useState([]);

  const preview = useMemo(() => previewExpression(expression), [expression]);

  const displayExpression = !expression
    ? ''
    : justEvaluated
      ? `${expression} =`
      : expression;

  const isError = Boolean(expression) && !justEvaluated && !preview.ok;
  const displayResult = justEvaluated && lastResult
    ? lastResult.text
    : isError
      ? preview.error
      : formatDisplay(preview.value) ?? '0';

  const inputDigit = useCallback((digit) => {
    setJustEvaluated(false);
    setExpression((prev) => appendDigit(justEvaluated ? '' : prev, digit));
  }, [justEvaluated]);

  const inputDot = useCallback(() => {
    setJustEvaluated(false);
    setExpression((prev) => appendDot(justEvaluated ? '' : prev));
  }, [justEvaluated]);

  const continueFromResult = justEvaluated && lastResult ? lastResult.plain : null;

  const inputOperator = useCallback((operator) => {
    setExpression((prev) => appendOperator(continueFromResult ?? prev, operator));
    setJustEvaluated(false);
  }, [continueFromResult]);

  const inputPercent = useCallback(() => {
    setExpression((prev) => appendPercent(continueFromResult ?? prev));
    setJustEvaluated(false);
  }, [continueFromResult]);

  const toggleNegative = useCallback(() => {
    setExpression((prev) => toggleSign(continueFromResult ?? prev));
    setJustEvaluated(false);
  }, [continueFromResult]);

  const deleteDigit = useCallback(() => {
    setJustEvaluated(false);
    setLastResult(null);
    setExpression((prev) => deleteLast(prev));
  }, []);

  const clearAll = useCallback(() => {
    setExpression('');
    setJustEvaluated(false);
    setLastResult(null);
  }, []);

  const equals = useCallback(() => {
    if (justEvaluated) return;
    const source = expressionToEvaluate(expression);
    if (!source) return;

    const result = evaluate(source);
    if (!result.ok) return;

    const text = formatDisplay(result.value);
    const plain = formatPlain(result.value);
    if (!text || !plain) return;

    setExpression(source);
    setLastResult({ text, plain });
    setJustEvaluated(true);
    setHistory((items) => [
      { id: crypto.randomUUID(), expression: source, result: text, plain },
      ...items,
    ].slice(0, HISTORY_LIMIT));
  }, [expression, justEvaluated]);

  const clearHistory = useCallback(() => setHistory([]), []);

  const recallHistory = useCallback((item) => {
    setExpression(item.expression);
    setLastResult({ text: item.result, plain: item.plain });
    setJustEvaluated(true);
  }, []);

  return {
    displayExpression,
    displayResult,
    isError,
    history,
    inputDigit,
    inputDot,
    inputOperator,
    inputPercent,
    toggleNegative,
    deleteDigit,
    clearAll,
    equals,
    clearHistory,
    recallHistory,
  };
}
