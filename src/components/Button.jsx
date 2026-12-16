const VARIANTS = {
  number:
    'bg-[#f3eee6] text-stone-900 hover:bg-[#e7e0d4] dark:bg-[#262b36] dark:text-stone-100 dark:hover:bg-[#313744]',
  action:
    'bg-[#e6dfd3] text-stone-700 hover:bg-[#dbd3c4] dark:bg-[#1d222c] dark:text-stone-300 dark:hover:bg-[#2a3140]',
  operator:
    'bg-[#f4e4c4] text-[#8a5a12] hover:bg-[#edd39a] dark:bg-[#3a2f1c] dark:text-[#f0c27a] dark:hover:bg-[#4a3b22]',
  equal:
    'bg-[#e0b15a] text-[#1c1408] hover:bg-[#e8c27a] dark:bg-[#e0b15a] dark:text-[#1c1408] dark:hover:bg-[#f0c27a]',
};

export default function Button({ label, variant = 'number', onClick, className = '', ariaLabel }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`min-h-14 touch-manipulation rounded-2xl text-lg font-medium shadow-sm transition duration-150 ease-out select-none hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c4923a] sm:min-h-16 sm:text-xl ${VARIANTS[variant]} ${className}`}
    >
      {label}
    </button>
  );
}
