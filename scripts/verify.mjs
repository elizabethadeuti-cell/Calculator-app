<<<<<<< HEAD
import { evaluate, formatDisplay, formatPlain, previewExpression } from '../src/utils/calculate.js';
import {
  appendDigit,
  appendDot,
  appendOperator,
=======
import { evaluate, formatDisplay, formatExpression, formatPlain, previewExpression } from '../src/utils/calculate.js';
import {
  appendDigit,
  appendDot,
  appendConstant,
  appendFactorial,
  appendFunction,
  appendOperator,
  appendParenthesis,
>>>>>>> 8a9fbd8 (initial commit)
  appendPercent,
  deleteLast,
  expressionToEvaluate,
  toggleSign,
} from '../src/utils/expression.js';

const MINUS = '\u2212';
const TIMES = '\u00d7';
const DIVIDE = '\u00f7';

let failed = 0;

function check(name, actual, expected) {
  const same = JSON.stringify(actual) === JSON.stringify(expected);
  if (!same) {
    failed += 1;
    console.error(`FAIL ${name}\n  actual   ${JSON.stringify(actual)}\n  expected ${JSON.stringify(expected)}`);
  }
}

function valueOf(expression) {
  const result = evaluate(expression);
  if (!result.ok) return result.error;
  return result.value;
}

check('add', valueOf('1+2'), 3);
check('precedence', valueOf(`2${TIMES}3+4`), 10);
check('subtract', valueOf(`10${MINUS}3`), 7);
check('divide', valueOf(`8${DIVIDE}2`), 4);
check('decimal', valueOf('5.5+4.5'), 10);
check('float', valueOf('0.1+0.2'), 0.3);
check('percent', valueOf('50%'), 0.5);
check('percent add', valueOf('50+10%'), 55);
check('percent sub', valueOf(`50${MINUS}10%`), 45);
check('percent mul', valueOf(`200${TIMES}10%`), 20);
check('percent div', valueOf(`50${DIVIDE}10%`), 500);
<<<<<<< HEAD
check('chained percent', valueOf('100+10%+10%'), 111);
check('negative', valueOf(`${MINUS}5+2`), -3);
check('unary product', valueOf(`12${TIMES}${MINUS}3`), -36);
check('fraction', valueOf(`1${DIVIDE}3`), 0.333333333333);
check('div zero', valueOf(`5${DIVIDE}0`), 'Cannot divide by zero');
check('mixed percent', valueOf(`8+2${TIMES}50%`), 9);
=======
check('percent after additive chain', valueOf('100+50+10%'), 165);
check('percent after multiplication', valueOf(`2${TIMES}3+10%`), 6.6);
check('chained percent', valueOf('100+10%+10%'), 121);
check('negative', valueOf(`${MINUS}5+2`), -3);
check('unary product', valueOf(`12${TIMES}${MINUS}3`), -36);
check('fraction', valueOf(`1${DIVIDE}3`), 0.333333333333333);
check('tiny result', valueOf(`0.0000001${TIMES}0.0000001`), 0.00000000000001);
const tinyOperand = `0.${'0'.repeat(199)}1`;
check('underflow rejected', valueOf(`${tinyOperand}${TIMES}${tinyOperand}`), 'Result is too small');
check('power underflow rejected', valueOf(`${tinyOperand}^3`), 'Result is too small');
check('underflowing literal rejected', valueOf(`0.${'0'.repeat(323)}1`), 'Result is too small');
check('div zero', valueOf(`5${DIVIDE}0`), 'Cannot divide by zero');
check('large exact integer', valueOf('9999999999999'), 9999999999999);
check('unsafe integer rejected', valueOf('9999999999999999'), 'Integer precision limit reached');
check('mixed percent', valueOf(`8+2${TIMES}50%`), 9);
check('square root', valueOf('sqrt(25)'), 5);
check('power', valueOf('2^3'), 8);
check('negative exponent', valueOf(`2^${MINUS}2`), 0.25);
check('right associative power', valueOf('2^3^2'), 512);
check('power precedence', valueOf('2+3×4^2'), 50);
check('factorial', valueOf('5!'), 120);
check('zero factorial', valueOf('0!'), 1);
check('negative factorial rejected', valueOf(`${MINUS}3!`), 'Factorial requires a non-negative integer');
check('fractional factorial rejected', valueOf('3.5!'), 'Factorial requires a non-negative integer');
check('square root domain rejected', valueOf(`sqrt(${MINUS}1)`), 'Square root requires a non-negative number');
check('parentheses', valueOf('2×(3+4)'), 14);
check('nested functions', valueOf('sqrt(3^2+4^2)'), 5);
check('degree sine', evaluate('sin(30)', { angleMode: 'DEG' }).value, 0.5);
check('degree cosine', evaluate('cos(60)', { angleMode: 'DEG' }).value, 0.5);
check('degree tangent', evaluate('tan(45)', { angleMode: 'DEG' }).value, 1);
check('radian sine', valueOf(`sin(π${DIVIDE}2)`), 1);
check('inverse sine degrees', evaluate('asin(0.5)', { angleMode: 'DEG' }).value, 30);
check('inverse cosine degrees', evaluate('acos(0.5)', { angleMode: 'DEG' }).value, 60);
check('inverse tangent degrees', evaluate('atan(1)', { angleMode: 'DEG' }).value, 45);
check('ln e', valueOf('ln(e)'), 1);
check('log 100', valueOf('log(100)'), 2);
check('undefined tangent rejected', evaluate('tan(90)', { angleMode: 'DEG' }).error, 'Tangent is undefined at this angle');
check('invalid logarithm rejected', valueOf('ln(0)'), 'Natural logarithm requires a positive number');
check('invalid inverse trig rejected', valueOf('asin(2)'), 'asin input must be between −1 and 1');
>>>>>>> 8a9fbd8 (initial commit)

check('preview trailing op', previewExpression('12+').value, 12);
check('plain negative', formatPlain(-12.5), `${MINUS}12.5`);
check('display grouped', formatDisplay(1234.5), '1,234.5');
<<<<<<< HEAD
=======
check('large integer display', formatDisplay(9999999999999), '9,999,999,999,999');
check('tiny result display', formatDisplay(0.00000000000001), '0.00000000000001');
check('scientific display formatting', formatExpression('sqrt(25)+asin(0.5)'), '√(25) + sin⁻¹(0.5)');
>>>>>>> 8a9fbd8 (initial commit)

let expr = '';
expr = appendDigit(expr, '1');
expr = appendDigit(expr, '2');
expr = appendOperator(expr, '+');
expr = appendDigit(expr, '3');
check('typed', expr, '12+3');
check('ready', expressionToEvaluate(expr), '12+3');
expr = toggleSign(expr);
check('sign', expr, `12+${MINUS}3`);
expr = appendPercent(expr);
check('signed percent', expr, `12+${MINUS}3%`);
expr = deleteLast(expr);
check('delete percent', expr, `12+${MINUS}3`);
expr = appendDot('12');
expr = appendDot(expr);
check('one dot', expr, '12.');
check('no leading zeros', appendDigit('0', '5'), '5');
check('operator replace', appendOperator('12+', TIMES), `12${TIMES}`);
<<<<<<< HEAD
=======
check('keyboard negative after multiply', appendOperator(`5${TIMES}`, MINUS), `5${TIMES}${MINUS}`);
check('negative product', valueOf(`5${TIMES}${MINUS}3`), -15);
check('function input wraps value', appendFunction('25', 'sqrt'), 'sqrt(25)');
check('function wraps current operand', appendFunction('2+3', 'sqrt'), '2+sqrt(3)');
check('function after operator starts argument', appendFunction('2+', 'sin'), '2+sin(');
check('constant after value multiplies', appendConstant('2', 'π'), `2${TIMES}π`);
check('factorial input', appendFactorial('5'), '5!');
check('parenthesis insertion', appendParenthesis('2+', '('), '2+(');
check('parenthesis closure', expressionToEvaluate('2×(3+4'), '2×(3+4)');
>>>>>>> 8a9fbd8 (initial commit)
check('dot then operator', appendOperator('12.', '+'), '12+');
check('dangling sign blocks operator', appendOperator(`12${TIMES}${MINUS}`, '+'), `12${TIMES}${MINUS}`);
check('second percent ignored', appendPercent('50%'), '50%');

if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log('all checks passed');
