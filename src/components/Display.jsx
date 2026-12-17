import { formatExpression } from '../utils/calculate';

export default function Display({ expression, result, isError }) {
  const shownExpression = expression ? formatExpression(expression.replace(/ =$/, '')) : '0';
  const withEquals = expression.endsWith('=') ? `${shownExpression} =` : shownExpression;

  return (
    <div
      className="calculator-display min-w-0 rounded-2xl bg-[#f7f3ec] px-4 py-4 sm:px-5 sm:py-5 dark:bg-[#10141b]"
      contentEditable={false}
    >
      <p contentEditable={false} className="calculator-expression max-h-14 overflow-x-auto whitespace-nowrap text-right font-mono text-sm text-stone-500 dark:text-stone-400">
        {expression ? withEquals : '0'}
      </p>
      <div className="result-scroll mt-2 overflow-x-auto" aria-live="polite" aria-atomic="true">
        <p
        contentEditable={false}
        className={`calculator-result w-max min-w-full whitespace-nowrap text-right font-mono tabular-nums ${
          isError
            ? 'text-2xl text-rose-600 sm:text-3xl dark:text-rose-400'
            : 'text-4xl tracking-tight text-stone-900 sm:text-5xl dark:text-stone-50'
        }`}
      >
        {result}
        </p>
      </div>
    </div>
  );
}
