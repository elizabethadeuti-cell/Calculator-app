import { evaluate, formatDisplay, formatPlain, previewExpression } from '../src/utils/calculate.js';
import {
  appendDigit,
  appendDot,
  appendOperator,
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
check('chained percent', valueOf('100+10%+10%'), 111);
check('negative', valueOf(`${MINUS}5+2`), -3);
check('unary product', valueOf(`12${TIMES}${MINUS}3`), -36);
check('fraction', valueOf(`1${DIVIDE}3`), 0.333333333333);
check('div zero', valueOf(`5${DIVIDE}0`), 'Cannot divide by zero');
check('mixed percent', valueOf(`8+2${TIMES}50%`), 9);

check('preview trailing op', previewExpression('12+').value, 12);
check('plain negative', formatPlain(-12.5), `${MINUS}12.5`);
check('display grouped', formatDisplay(1234.5), '1,234.5');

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
check('dot then operator', appendOperator('12.', '+'), '12+');
check('dangling sign blocks operator', appendOperator(`12${TIMES}${MINUS}`, '+'), `12${TIMES}${MINUS}`);
check('second percent ignored', appendPercent('50%'), '50%');

if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log('all checks passed');
