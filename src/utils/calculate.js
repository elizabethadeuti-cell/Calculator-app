const PLUS = '+';
const MINUS = '\u2212';
const TIMES = '\u00d7';
const DIVIDE = '\u00f7';

function roundNumber(value) {
  if (!Number.isFinite(value)) return value;
  return Number(value.toPrecision(12));
}

function expandExponential(text) {
  const match = text.match(/^(-?)(\d+)(?:\.(\d+))?e([+-]?\d+)$/i);
  if (!match) return null;

  const sign = match[1];
  const digits = match[2] + (match[3] || '');
  const decimalIndex = match[2].length + Number(match[4]);

  if (decimalIndex > 16 || decimalIndex < -12) return null;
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
  return expression.replaceAll(/[+\u2212\u00d7\u00f7]/g, (operator, offset, source) => {
    if (operator === MINUS) {
      const before = offset === 0 ? '' : source[offset - 1];
      if (offset === 0 || /[+\u2212\u00d7\u00f7]/.test(before)) return operator;
    }
    return ` ${operator} `;
  });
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
      character === PLUS ||
      character === TIMES ||
      character === DIVIDE ||
      isBinaryMinus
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

    tokens.push({
      type: 'num',
      value: Number(raw.replace(/\.$/, '')),
      percent,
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
    if (token.incomplete) return null;

    if (!token.percent) {
      resolved.push({ type: 'num', value: token.value });
      continue;
    }

    const previous = resolved[resolved.length - 1];
    if (previous?.type === 'op' && (previous.value === PLUS || previous.value === MINUS)) {
      const left = resolved[resolved.length - 2];
      if (left?.type !== 'num') return null;
      resolved.push({ type: 'num', value: (left.value * token.value) / 100 });
    } else {
      resolved.push({ type: 'num', value: token.value / 100 });
    }
  }

  return resolved;
}

function compute(tokens) {
  if (!tokens?.length || tokens[0].type !== 'num') return { error: 'Invalid expression' };

  const collapsed = [];
  for (let index = 0; index < tokens.length; ) {
    const token = tokens[index];
    const next = tokens[index + 1];

    if (token.type === 'num' && (next?.value === TIMES || next?.value === DIVIDE)) {
      let total = token.value;
      let cursor = index;
      while (tokens[cursor + 1]?.value === TIMES || tokens[cursor + 1]?.value === DIVIDE) {
        const operator = tokens[cursor + 1].value;
        const right = tokens[cursor + 2];
        if (right?.type !== 'num') return { error: 'Invalid expression' };
        if (operator === DIVIDE) {
          if (right.value === 0) return { error: 'Cannot divide by zero' };
          total /= right.value;
        } else {
          total *= right.value;
        }
        cursor += 2;
      }
      collapsed.push({ type: 'num', value: total });
      index = cursor + 1;
      continue;
    }

    collapsed.push(token);
    index += 1;
  }

  if (collapsed[0]?.type !== 'num') return { error: 'Invalid expression' };

  let total = collapsed[0].value;
  for (let index = 1; index < collapsed.length; index += 2) {
    const operator = collapsed[index];
    const right = collapsed[index + 1];
    if (operator?.type !== 'op' || right?.type !== 'num') return { error: 'Invalid expression' };
    if (operator.value === PLUS) total += right.value;
    else if (operator.value === MINUS) total -= right.value;
    else return { error: 'Invalid expression' };
  }

  if (!Number.isFinite(total)) return { error: 'Result is too large' };
  return { value: roundNumber(total) };
}

export function evaluate(expression) {
  const normalized = expression.replace(/\.$/, '');
  if (!normalized) return { ok: true, value: 0 };

  const resolved = resolvePercents(tokenize(normalized));
  if (!resolved) return { ok: false, error: 'Invalid expression' };

  const result = compute(resolved);
  if (result.error) return { ok: false, error: result.error };

  if (!formatPlain(result.value)) return { ok: false, error: 'Result is too large' };
  return { ok: true, value: result.value };
}

export function completableExpression(expression) {
  return expression
    .replace(/(^|[+\u2212\u00d7\u00f7])\u2212$/, '$1')
    .replace(/[+\u2212\u00d7\u00f7]+$/, '')
    .replace(/\.$/, '');
}

export function previewExpression(expression) {
  const completable = completableExpression(expression);
  if (!completable) return { ok: true, value: 0 };
  return evaluate(completable);
}
