import { formatExpression } from '../utils/calculate';

export default function HistoryPanel({ history, onClear, onRecall }) {
  return (
    <section className="flex min-h-72 flex-col rounded-[28px] border border-stone-200/80 bg-white/85 p-4 shadow-[0_24px_60px_-30px_rgba(60,40,10,0.35)] backdrop-blur sm:p-6 dark:border-white/10 dark:bg-[#161b24]/90">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-sans text-lg font-semibold tracking-tight text-stone-900 dark:text-stone-50">
            History
          </h2>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Select an entry to reuse it
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          disabled={history.length === 0}
          className="rounded-full px-3 py-1.5 text-sm font-medium text-stone-600 transition hover:bg-stone-200/70 disabled:cursor-not-allowed disabled:opacity-40 dark:text-stone-300 dark:hover:bg-white/10"
        >
          Clear
        </button>
      </div>

      {history.length === 0 ? (
        <div className="flex flex-1 items-center justify-center px-6 py-10 text-center">
          <p className="max-w-xs text-sm leading-6 text-stone-500 dark:text-stone-400">
            Completed calculations will appear here. Press equals to save the current result.
          </p>
        </div>
      ) : (
        <ul className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1 lg:max-h-[34rem]">
          {history.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onRecall(item)}
                className="flex w-full items-baseline justify-between gap-4 rounded-2xl bg-[#f7f3ec] px-4 py-3 text-left transition hover:-translate-y-0.5 hover:bg-[#efe8dc] dark:bg-[#10141b] dark:hover:bg-[#1c2330]"
              >
                <span className="font-mono text-sm break-all text-stone-500 dark:text-stone-400">
                  {formatExpression(item.expression)}
                </span>
                <span className="shrink-0 font-mono text-base font-medium text-stone-900 tabular-nums dark:text-stone-50">
                  {item.result}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
