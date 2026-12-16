const MINUS = '\u2212';
const TIMES = '\u00d7';
const OPERATORS = new Set(['+', MINUS, TIMES, '\u00f7', '^']);
const VALID_FUNCTIONS = new Set(['sqrt', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'ln', 'log']);

function isOperator(character) {
  return OPERATORS.has(character);
}

function isOperandEnd(character) {
  return Boolean(character) && /[0-9.%!)\u03c0e]/.test(character);
}

export function endsWithBinaryOperator(expression) {
  if (!expression) return false;
  const last = expression.at(-1);
  if (!isOperator(last)) return false;
  if (last !== MINUS) return true;
  return isOperandEnd(expression.at(-2));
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
    && (index === 0 || isOperator(expression[index - 1]) || expression[index - 1] === '(');
  if (!landedOnUnaryMinus) index += 1;

  if (index >= expression.length) return null;
  return { start: index, text: expression.slice(index) };
}

function currentOperandRange(expression) {
  if (!endsWithCompleteValue(expression)) return null;
  const end = expression.length;
  let index = end - 1;

  while (index >= 0 && /[%!]/.test(expression[index])) index -= 1;

  if (expression[index] === ')') {
    let depth = 1;
    index -= 1;
    while (index >= 0 && depth > 0) {
      if (expression[index] === ')') depth += 1;
      else if (expression[index] === '(') depth -= 1;
      index -= 1;
    }
    if (depth !== 0) return null;
    let start = index + 1;
    let nameStart = start - 1;
    while (nameStart >= 0 && /[a-z]/i.test(expression[nameStart])) nameStart -= 1;
    const name = expression.slice(nameStart + 1, start);
    if (VALID_FUNCTIONS.has(name)) start = nameStart + 1;
    return { start, end };
  }

  if (expression[index] === 'π' || expression[index] === 'e') {
    return { start: index, end };
  }

  while (index >= 0 && /[0-9.]/.test(expression[index])) index -= 1;
  if (index === end - 1) return null;
  if (
    expression[index] === MINUS
    && (index === 0 || isOperator(expression[index - 1]) || expression[index - 1] === '(')
  ) {
    index -= 1;
  }
  return { start: index + 1, end };
}

function endsWithCompleteValue(expression) {
  const last = expression.at(-1);
  return /[0-9)%!\u03c0e]/.test(last ?? '');
}

export function appendDigit(expression, digit) {
  if (expression.endsWith('%')) return expression;
  if (/[)!\u03c0e]$/.test(expression)) return `${expression}${TIMES}${digit}`;

  const current = currentNumber(expression);
  if (!current) return expression + digit;
  if (current.text === '0') return expression.slice(0, current.start) + digit;
  if (current.text === `${MINUS}0`) return expression.slice(0, current.start) + MINUS + digit;
  return expression + digit;
}

export function appendDot(expression) {
  if (expression.endsWith('%')) return expression;
  if (/[)!\u03c0e]$/.test(expression)) return `${expression}${TIMES}0.`;

  const current = currentNumber(expression);
  if (!current) return `${expression}0.`;
  if (current.text.includes('.') || current.text.endsWith('%')) return expression;
  return `${expression}.`;
}

export function appendOperator(expression, operator) {
  if (operator === MINUS && expression === '') return MINUS;
  if (operator === MINUS && endsWithBinaryOperator(expression)) return expression + MINUS;

  const base = expression === '' ? '0' : expression;
  if (endsWithUnaryMinus(base)) {
    const current = currentNumber(base);
    if (!current || !/[0-9]/.test(current.text)) return expression;
  }

  let next = base.endsWith('.') ? base.slice(0, -1) : base;
  if (endsWithBinaryOperator(next)) next = next.slice(0, -1);
  if (!endsWithCompleteValue(next)) return expression;
  return next + operator;
}

export function appendPercent(expression) {
  const current = currentNumber(expression);
  if (current && !current.text.includes('%') && /[0-9]/.test(current.text)) {
    const base = expression.endsWith('.') ? expression.slice(0, -1) : expression;
    return `${base}%`;
  }
  if (/[)!\u03c0e]$/.test(expression)) return `${expression}%`;
  return expression;
}

export function appendConstant(expression, constant) {
  const base = expression.endsWith('.') ? expression.slice(0, -1) : expression;
  if (!base || endsWithBinaryOperator(base) || base.endsWith('(')) return base + constant;
  return endsWithCompleteValue(base) ? `${base}${TIMES}${constant}` : base + constant;
}

export function appendFunction(expression, name) {
  if (!VALID_FUNCTIONS.has(name)) return expression;
  const base = expression.endsWith('.') ? expression.slice(0, -1) : expression;
  const operand = currentOperandRange(base);
  if (!operand) return `${base}${name}(`;
  return `${base.slice(0, operand.start)}${name}(${base.slice(operand.start, operand.end)})${base.slice(operand.end)}`;
}

export function appendFactorial(expression) {
  if (endsWithCompleteValue(expression) && !endsWithBinaryOperator(expression)) {
    return expression + '!';
  }
  return expression;
}

export function appendParenthesis(expression, parenthesis) {
  if (parenthesis === '(') {
    if (expression.endsWith('(')) return expression;
    const base = expression.endsWith('.') ? expression.slice(0, -1) : expression;
    return endsWithCompleteValue(base) ? `${base}${TIMES}(` : `${base}(`;
  }
  if (parenthesis !== ')') return expression;

  let balance = 0;
  for (const character of expression) {
    if (character === '(') balance += 1;
    else if (character === ')') balance -= 1;
  }
  if (balance <= 0 || !endsWithCompleteValue(expression)) return expression;
  return expression + ')';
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
  let candidate = expression.endsWith('.') ? expression.slice(0, -1) : expression;
  if (!/[0-9)%!\u03c0e]$/.test(candidate)) return null;

  let balance = 0;
  for (const character of candidate) {
    if (character === '(') balance += 1;
    else if (character === ')') balance -= 1;
    if (balance < 0) return null;
  }
  candidate += ')'.repeat(balance);
  return candidate;
}
