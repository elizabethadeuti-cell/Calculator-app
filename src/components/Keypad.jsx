import Button from './Button';

const KEYS = [
  { id: 'ac', label: 'AC', variant: 'action', type: 'clear' },
  { id: 'del', label: 'DEL', variant: 'action', type: 'delete' },
  { id: 'percent', label: '%', variant: 'action', type: 'percent' },
  { id: 'divide', label: '\u00f7', variant: 'operator', type: 'operator' },
  { id: '7', label: '7', variant: 'number', type: 'digit' },
  { id: '8', label: '8', variant: 'number', type: 'digit' },
  { id: '9', label: '9', variant: 'number', type: 'digit' },
  { id: 'multiply', label: '\u00d7', variant: 'operator', type: 'operator' },
  { id: '4', label: '4', variant: 'number', type: 'digit' },
  { id: '5', label: '5', variant: 'number', type: 'digit' },
  { id: '6', label: '6', variant: 'number', type: 'digit' },
  { id: 'minus', label: '\u2212', variant: 'operator', type: 'operator' },
  { id: '1', label: '1', variant: 'number', type: 'digit' },
  { id: '2', label: '2', variant: 'number', type: 'digit' },
  { id: '3', label: '3', variant: 'number', type: 'digit' },
  { id: 'plus', label: '+', variant: 'operator', type: 'operator' },
  { id: 'sign', label: '+/\u2212', variant: 'number', type: 'sign' },
  { id: '0', label: '0', variant: 'number', type: 'digit' },
  { id: 'dot', label: '.', variant: 'number', type: 'dot' },
  { id: 'equals', label: '=', variant: 'equal', type: 'equals' },
];

export default function Keypad({ calculator }) {
  const press = (key) => {
    if (key.type === 'digit') calculator.inputDigit(key.label);
    else if (key.type === 'dot') calculator.inputDot();
    else if (key.type === 'operator') calculator.inputOperator(key.label);
    else if (key.type === 'percent') calculator.inputPercent();
    else if (key.type === 'sign') calculator.toggleNegative();
    else if (key.type === 'delete') calculator.deleteDigit();
    else if (key.type === 'clear') calculator.clearAll();
    else if (key.type === 'equals') calculator.equals();
  };

  return (
    <div className="keypad-grid grid grid-cols-4 gap-2 sm:gap-3" role="group" aria-label="Calculator keys">
      {KEYS.map((key) => (
        <Button
          key={key.id}
          label={key.label}
          variant={key.variant}
          className="calculator-key"
          onClick={() => press(key)}
        />
      ))}
    </div>
  );
}
