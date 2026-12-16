import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  evaluate,
  formatDisplay,
  formatPlain,
  previewExpression,
} from '../utils/calculate';
import {
  appendDigit,
  appendDot,
  appendConstant,
  appendFactorial,
  appendFunction,
  appendOperator,
  appendParenthesis,
  appendPercent,
  deleteLast,
  expressionToEvaluate,
  toggleSign,
} from '../utils/expression';

const HISTORY_LIMIT = 50;
const HISTORY_STORAGE_KEY = 'calculator-history';

function readHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((item) =>
        item && typeof item.id === 'string'
        && typeof item.expression === 'string'
        && typeof item.result === 'string'
        && typeof item.plain === 'string'
      )
      .slice(0, HISTORY_LIMIT);
  } catch {
    return [];
  }
}

export function useCalculator() {
  const [expression, setExpression] = useState('');
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [history, setHistory] = useState(readHistory);
  const [angleMode, setAngleMode] = useState('RAD');

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // History remains available for the current visit if storage is blocked.
    }
  }, [history]);

  const preview = useMemo(
    () => previewExpression(expression, { angleMode }),
    [expression, angleMode],
  );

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

  const continueFromResult = justEvaluated && lastResult ? lastResult.plain : null;

  const inputDigit = useCallback((digit) => {
    setJustEvaluated(false);
    setExpression((prev) => appendDigit(justEvaluated ? '' : prev, digit));
  }, [justEvaluated]);

  const inputDot = useCallback(() => {
    setJustEvaluated(false);
    setExpression((prev) => appendDot(justEvaluated ? '' : prev));
  }, [justEvaluated]);

  const inputConstant = useCallback((constant) => {
    setExpression((prev) => appendConstant(continueFromResult ?? prev, constant));
    setJustEvaluated(false);
  }, [continueFromResult]);

  const inputScientificFunction = useCallback((name) => {
    setExpression((prev) => appendFunction(continueFromResult ?? prev, name));
    setJustEvaluated(false);
  }, [continueFromResult]);

  const inputFactorial = useCallback(() => {
    setExpression((prev) => appendFactorial(continueFromResult ?? prev));
    setJustEvaluated(false);
  }, [continueFromResult]);

  const inputParenthesis = useCallback((parenthesis) => {
    setExpression((prev) => appendParenthesis(continueFromResult ?? prev, parenthesis));
    setJustEvaluated(false);
  }, [continueFromResult]);

  const toggleAngleMode = useCallback(() => {
    setAngleMode((current) => (current === 'RAD' ? 'DEG' : 'RAD'));
  }, []);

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

    const result = evaluate(source, { angleMode });
    if (!result.ok) return;

    const text = formatDisplay(result.value);
    const plain = formatPlain(result.value);
    if (!text || !plain) return;

    setExpression(source);
    setLastResult({ text, plain });
    setJustEvaluated(true);
    setHistory((items) => [
      { id: crypto.randomUUID(), expression: source, result: text, plain, angleMode },
      ...items,
    ].slice(0, HISTORY_LIMIT));
  }, [angleMode, expression, justEvaluated]);

  const clearHistory = useCallback(() => setHistory([]), []);

  const recallHistory = useCallback((item) => {
    setExpression(item.expression);
    setLastResult({ text: item.result, plain: item.plain });
    if (item.angleMode === 'DEG' || item.angleMode === 'RAD') setAngleMode(item.angleMode);
    setJustEvaluated(true);
  }, []);

  return {
    displayExpression,
    displayResult,
    isError,
    history,
    inputDigit,
    inputDot,
    inputConstant,
    inputScientificFunction,
    inputFactorial,
    inputParenthesis,
    inputOperator,
    inputPercent,
    toggleNegative,
    deleteDigit,
    clearAll,
    equals,
    clearHistory,
    recallHistory,
    angleMode,
    toggleAngleMode,
  };
}
