const PLUS = '+';
const MINUS = '\u2212';
const TIMES = '\u00d7';
const DIVIDE = '\u00f7';
const POWER = '^';

const FUNCTIONS = new Set(['sqrt', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'ln', 'log']);

function cleanTrigResult(value) {
  if (Math.abs(value) < 1e-15) return 0;
  const nearestInteger = Math.round(value);
  return Math.abs(value - nearestInteger) < 1e-15 ? nearestInteger : value;
}

function roundNumber(value) {
  if (!Number.isFinite(value)) return value;
  if (Number.isInteger(value)) return value;
  return Number(value.toPrecision(15));
}

function expandExponential(text) {
  const match = text.match(/^(-?)(\d+)(?:\.(\d+))?e([+-]?\d+)$/i);
  if (!match) return null;

  const sign = match[1];
  const digits = match[2] + (match[3] || '');
  const decimalIndex = match[2].length + Number(match[4]);

  if (decimalIndex > 309 || decimalIndex < -323) return null;
  if (decimalIndex >= digits.length) {
    return sign + digits + '0'.repeat(decimalIndex - digits.length);
  }
  if (decimalIndex <= 0) {
    return sign + '0.' + '0'.repeat(-decimalIndex) + digits;
  }
  return sign + digits.slice(0, decimalIndex) + '.' + digits.slice(decimalIndex);
}

export function formatPlain(value) {
  if (!Number.isFinite(value)) return null;

  const rounded = roundNumber(value);
  if (rounded === 0) return '0';

  let text = String(rounded);
  if (/e/i.test(text)) {
    const expanded = expandExponential(text);
    if (!expanded) return null;
    text = expanded;
  }

  if (text.startsWith('-')) return MINUS + text.slice(1);
  return text;
}

export function formatDisplay(value) {
  const plain = formatPlain(value);
  if (!plain) return null;

  const negative = plain.startsWith(MINUS);
  const body = negative ? plain.slice(1) : plain;
  const [whole, fraction] = body.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (negative ? MINUS : '') + grouped + (fraction ? `.${fraction}` : '');
}

export function formatExpression(expression) {
  const spaced = expression.replaceAll(/[+\u2212\u00d7\u00f7^]/g, (operator, offset, source) => {
    if (operator === MINUS) {
      const before = offset === 0 ? '' : source[offset - 1];
      if (offset === 0 || /[+\u2212\u00d7\u00f7^(]/.test(before)) return operator;
    }
    return ` ${operator} `;
  });
  return spaced
    .replace(/\bsqrt(?=\()/g, '√')
    .replace(/\basin(?=\()/g, 'sin⁻¹')
    .replace(/\bacos(?=\()/g, 'cos⁻¹')
    .replace(/\batan(?=\()/g, 'tan⁻¹');
}

function calculateFunction(name, value, angleMode) {
  const radians = angleMode === 'DEG' ? (value * Math.PI) / 180 : value;

  switch (name) {
    case 'sqrt':
      return value < 0
        ? { error: 'Square root requires a non-negative number' }
        : { value: Math.sqrt(value) };
    case 'sin': return { value: cleanTrigResult(Math.sin(radians)) };
    case 'cos': return { value: cleanTrigResult(Math.cos(radians)) };
    case 'tan':
      if (Math.abs(Math.cos(radians)) < 1e-12) return { error: 'Tangent is undefined at this angle' };
      return { value: cleanTrigResult(Math.tan(radians)) };
    case 'asin':
    case 'acos':
      if (value < -1 || value > 1) return { error: `${name} input must be between −1 and 1` };
      {
        const result = name === 'asin' ? Math.asin(value) : Math.acos(value);
        return { value: angleMode === 'DEG' ? (result * 180) / Math.PI : result };
      }
    case 'atan': {
      const result = Math.atan(value);
      return { value: angleMode === 'DEG' ? (result * 180) / Math.PI : result };
    }
    case 'ln':
      return value <= 0
        ? { error: 'Natural logarithm requires a positive number' }
        : { value: Math.log(value) };
    case 'log':
      return value <= 0
        ? { error: 'Logarithm requires a positive number' }
        : { value: Math.log10(value) };
    default:
      return { error: 'Unknown scientific function' };
  }
}

function factorial(value) {
  if (!Number.isInteger(value) || value < 0) {
    return { error: 'Factorial requires a non-negative integer' };
  }
  if (value > 18) return { error: 'Factorial exceeds the safe integer range' };

  let result = 1;
  for (let factor = 2; factor <= value; factor += 1) result *= factor;
  return { value: result };
}

function evaluateInner(source, options) {
  const result = evaluate(source, options);
  return result.ok ? { value: result.value } : { error: result.error };
}

function resolveScientific(source, options) {
  let expression = source
    .replaceAll('π', String(Math.PI))
    .replace(/\be\b/g, String(Math.E));

  for (let pass = 0; pass < 200; pass += 1) {
    const functionCall = /([a-z]+)\(([^()]*)\)/i.exec(expression);
    if (functionCall) {
      const name = functionCall[1].toLowerCase();
      if (!FUNCTIONS.has(name)) return { error: 'Unknown scientific function' };
      const argument = evaluateInner(functionCall[2], options);
      if (argument.error) return argument;
      const result = calculateFunction(name, argument.value, options.angleMode ?? 'RAD');
      if (result.error) return result;
      if (!Number.isFinite(result.value)) return { error: 'Invalid scientific result' };
      const replacement = formatPlain(result.value);
      if (!replacement) return { error: 'Result is too large' };
      expression = expression.slice(0, functionCall.index)
        + replacement
        + expression.slice(functionCall.index + functionCall[0].length);
      continue;
    }

    const group = /\(([^()]*)\)/.exec(expression);
    if (group) {
      const result = evaluateInner(group[1], options);
      if (result.error) return result;
      const replacement = formatPlain(result.value);
      if (!replacement) return { error: 'Result is too large' };
      expression = expression.slice(0, group.index)
        + replacement
        + expression.slice(group.index + group[0].length);
      continue;
    }

    const factorialMatch = /([\u2212-]?\d+(?:\.\d+)?)!/.exec(expression);
    if (factorialMatch) {
      const operand = Number(factorialMatch[1].replace(MINUS, '-'));
      const result = factorial(operand);
      if (result.error) return result;
      expression = expression.slice(0, factorialMatch.index)
        + String(result.value)
        + expression.slice(factorialMatch.index + factorialMatch[0].length);
      continue;
    }

    break;
  }

  if (/[()!a-zπ]/i.test(expression)) return { error: 'Invalid expression' };
  return { expression };
}

function tokenize(expression) {
  const tokens = [];
  let index = 0;

  while (index < expression.length) {
    const start = index;
    const character = expression[index];
    const previous = tokens[tokens.length - 1];
    const isBinaryMinus = character === MINUS && previous?.type === 'num';

    if (
      character === PLUS
      || character === TIMES
      || character === DIVIDE
      || character === POWER
      || isBinaryMinus
    ) {
      tokens.push({ type: 'op', value: character });
      index += 1;
      continue;
    }

    let raw = '';
    if (character === MINUS) {
      raw = '-';
      index += 1;
    }

    let sawDigit = false;
    let sawDot = false;
    while (index < expression.length) {
      const next = expression[index];
      if (next >= '0' && next <= '9') {
        raw += next;
        sawDigit = true;
        index += 1;
      } else if (next === '.' && !sawDot) {
        raw += '.';
        sawDot = true;
        index += 1;
      } else {
        break;
      }
    }

    let percent = false;
    if (sawDigit && expression[index] === '%') {
      percent = true;
      index += 1;
    }

    if (!sawDigit || index === start) {
      tokens.push({ type: 'num', incomplete: true });
      break;
    }

    const value = Number(raw.replace(/\.$/, ''));
    tokens.push({
      type: 'num',
      value,
      percent,
      underflow: value === 0 && /[1-9]/.test(raw),
    });
  }

  return tokens;
}

function resolvePercents(tokens) {
  const resolved = [];

  for (const token of tokens) {
    if (token.type === 'op') {
      resolved.push(token);
      continue;
    }
    if (token.incomplete) return { error: 'Invalid expression' };

    if (!token.percent) {
      resolved.push({ type: 'num', value: token.value, underflow: token.underflow });
      continue;
    }

    const previous = resolved[resolved.length - 1];
    if (previous?.type === 'op' && (previous.value === PLUS || previous.value === MINUS)) {
      const base = compute(resolved.slice(0, -1));
      if (base.error) return base;
      resolved.push({ type: 'num', value: (base.value * token.value) / 100 });
    } else {
      resolved.push({ type: 'num', value: token.value / 100 });
    }
  }

  return { tokens: resolved };
}

function validateNumber(value) {
  if (!Number.isFinite(value)) return { error: 'Result is too large' };
  if (Number.isInteger(value) && !Number.isSafeInteger(value)) {
    return { error: 'Integer precision limit reached' };
  }
  return null;
}

function collapsePowers(tokens) {
  const collapsed = [...tokens];
  for (let index = collapsed.length - 2; index > 0; index -= 2) {
    const operator = collapsed[index];
    if (operator?.type !== 'op' || operator.value !== POWER) continue;
    const left = collapsed[index - 1];
    const right = collapsed[index + 1];
    if (left?.type !== 'num' || right?.type !== 'num') return { error: 'Invalid expression' };
    const value = Math.pow(left.value, right.value);
    if (Number.isNaN(value)) return { error: 'Invalid power operation' };
    if (value === 0 && left.value !== 0 && right.value > 0) {
      return { error: 'Result is too small' };
    }
    const error = validateNumber(value);
    if (error) return error;
    collapsed.splice(index - 1, 3, { type: 'num', value });
  }
  return { tokens: collapsed };
}

function compute(tokens) {
  if (!tokens?.length || tokens[0].type !== 'num') return { error: 'Invalid expression' };
  if (tokens.some((token) => token.type === 'num' && token.underflow)) {
    return { error: 'Result is too small' };
  }
  for (const token of tokens) {
    if (token.type !== 'num') continue;
    const error = validateNumber(token.value);
    if (error) return error;
  }

  const powered = collapsePowers(tokens);
  if (powered.error) return powered;

  const multiplied = [];
  for (let index = 0; index < powered.tokens.length; ) {
    const token = powered.tokens[index];
    const next = powered.tokens[index + 1];

    if (token.type === 'num' && (next?.value === TIMES || next?.value === DIVIDE)) {
      let total = token.value;
      let cursor = index;
      while (powered.tokens[cursor + 1]?.value === TIMES || powered.tokens[cursor + 1]?.value === DIVIDE) {
        const operator = powered.tokens[cursor + 1].value;
        const right = powered.tokens[cursor + 2];
        if (right?.type !== 'num') return { error: 'Invalid expression' };
        const previousTotal = total;
        if (operator === DIVIDE) {
          if (right.value === 0) return { error: 'Cannot divide by zero' };
          total /= right.value;
        } else {
          total *= right.value;
        }
        if (total === 0 && previousTotal !== 0 && right.value !== 0) {
          return { error: 'Result is too small' };
        }
        const error = validateNumber(total);
        if (error) return error;
        cursor += 2;
      }
      multiplied.push({ type: 'num', value: total });
      index = cursor + 1;
      continue;
    }

    multiplied.push(token);
    index += 1;
  }

  if (multiplied[0]?.type !== 'num') return { error: 'Invalid expression' };

  let total = multiplied[0].value;
  for (let index = 1; index < multiplied.length; index += 2) {
    const operator = multiplied[index];
    const right = multiplied[index + 1];
    if (operator?.type !== 'op' || right?.type !== 'num') return { error: 'Invalid expression' };
    if (operator.value === PLUS) total += right.value;
    else if (operator.value === MINUS) total -= right.value;
    else return { error: 'Invalid expression' };
    const error = validateNumber(total);
    if (error) return error;
  }

  return { value: roundNumber(total) };
}

export function evaluate(expression, options = {}) {
  const normalized = expression.replace(/\.$/, '');
  if (!normalized) return { ok: true, value: 0 };

  const scientific = resolveScientific(normalized, options);
  if (scientific.error) return { ok: false, error: scientific.error };

  const tokens = tokenize(scientific.expression);
  if (tokens.some((token) => token.type === 'num' && token.underflow)) {
    return { ok: false, error: 'Result is too small' };
  }
  const resolved = resolvePercents(tokens);
  if (resolved.error) return { ok: false, error: resolved.error };

  const result = compute(resolved.tokens);
  if (result.error) return { ok: false, error: result.error };
  if (!formatPlain(result.value)) return { ok: false, error: 'Result is too large' };
  return { ok: true, value: result.value };
}

function closeOpenParentheses(expression) {
  let open = 0;
  for (const character of expression) {
    if (character === '(') open += 1;
    else if (character === ')') open -= 1;
  }
  if (open < 0) return null;
  return expression + ')'.repeat(open);
}

export function completableExpression(expression) {
  let candidate = expression.replace(/\.$/, '');
  candidate = candidate.replace(/[+\u2212\u00d7\u00f7^]+$/, '');

  while (candidate.endsWith('(')) {
    const pendingFunction = candidate.match(/(?:sqrt|sin|cos|tan|asin|acos|atan|ln|log)\($/);
    candidate = pendingFunction
      ? candidate.slice(0, -pendingFunction[0].length)
      : candidate.slice(0, -1);
    candidate = candidate.replace(/[+\u2212\u00d7\u00f7^]+$/, '');
  }

  return closeOpenParentheses(candidate) ?? '';
}

export function previewExpression(expression, options = {}) {
  const completable = completableExpression(expression);
  if (!completable) return { ok: true, value: 0 };
  return evaluate(completable, options);
}
