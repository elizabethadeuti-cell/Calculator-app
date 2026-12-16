const MINUS = '\u2212';
const OPERATORS = new Set(['+', MINUS, '\u00d7', '\u00f7']);

function isOperator(character) {
  return OPERATORS.has(character);
}

export function endsWithBinaryOperator(expression) {
  if (!expression) return false;
  const last = expression.at(-1);
  if (!isOperator(last)) return false;
  if (last !== MINUS) return true;
  const before = expression.at(-2);
  return Boolean(before) && /[0-9.%]/.test(before);
}

function endsWithUnaryMinus(expression) {
  return expression.at(-1) === MINUS && !endsWithBinaryOperator(expression);
}

function currentNumber(expression) {
  if (!expression || endsWithBinaryOperator(expression)) return null;

  let index = expression.length - 1;
  if (expression[index] === '%') index -= 1;

  while (index >= 0 && /[0-9.]/.test(expression[index])) index -= 1;

  const landedOnUnaryMinus = index >= 0
    && expression[index] === MINUS
    && (index === 0 || isOperator(expression[index - 1]));

  if (!landedOnUnaryMinus) index += 1;

  if (index >= expression.length) return null;
  return { start: index, text: expression.slice(index) };
}

export function appendDigit(expression, digit) {
  if (expression.endsWith('%')) return expression;

  const current = currentNumber(expression);
  if (!current) return expression + digit;
  if (current.text === '0') return expression.slice(0, current.start) + digit;
  if (current.text === `${MINUS}0`) return expression.slice(0, current.start) + MINUS + digit;
  return expression + digit;
}

export function appendDot(expression) {
  if (expression.endsWith('%')) return expression;

  const current = currentNumber(expression);
  if (!current) return `${expression}0.`;
  if (current.text.includes('.') || current.text.endsWith('%')) return expression;
  if (current.text === MINUS) return `${expression}0.`;
  return `${expression}.`;
}

export function appendOperator(expression, operator) {
  const base = expression === '' ? '0' : expression;
  if (endsWithUnaryMinus(base)) {
    const current = currentNumber(base);
    if (!current || !/[0-9]/.test(current.text)) return expression;
  }

  let next = base.endsWith('.') ? base.slice(0, -1) : base;
  if (endsWithBinaryOperator(next)) next = next.slice(0, -1);
  if (!/[0-9%]/.test(next.at(-1) ?? '')) return expression;
  return next + operator;
}

export function appendPercent(expression) {
  const current = currentNumber(expression);
  if (!current || current.text.includes('%') || !/[0-9]/.test(current.text)) return expression;
  const base = expression.endsWith('.') ? expression.slice(0, -1) : expression;
  return `${base}%`;
}

export function toggleSign(expression) {
  const current = currentNumber(expression);
  if (!current || !/[0-9]/.test(current.text)) {
    if (endsWithUnaryMinus(expression)) return expression.slice(0, -1);
    return expression + MINUS;
  }

  if (current.text.startsWith(MINUS)) {
    return expression.slice(0, current.start) + current.text.slice(1);
  }
  return expression.slice(0, current.start) + MINUS + current.text;
}

export function deleteLast(expression) {
  return expression.slice(0, -1);
}

export function expressionToEvaluate(expression) {
  if (!expression) return null;
  const stripped = expression.endsWith('.') ? expression.slice(0, -1) : expression;
  if (!/\d%?$/.test(stripped)) return null;
  return stripped;
}
