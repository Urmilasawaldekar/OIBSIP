

const display = document.querySelector('#display');
const history = document.querySelector('#history');

const ADD = '+';
const SUBTRACT = '-';
const MULTIPLY = '*';
const DIVIDE = '/';

const OPERATORS = [ADD, SUBTRACT, MULTIPLY, DIVIDE];
const MAX_DIGITS = 14;

let currentValue = '0';
let storedValue = null;
let currentOperator = null;
let shouldResetDisplay = false;

function updateScreen() {
  display.textContent = currentValue;
  display.parentElement.classList.toggle(
    'is-error',
    currentValue === 'Error' || currentValue === 'Cannot divide by 0'
  );

  if (currentOperator !== null && storedValue !== null) {
    history.textContent = `${storedValue} ${currentOperator}`;
  }
}

function showError(message) {
  currentValue = message;
  storedValue = null;
  currentOperator = null;
  shouldResetDisplay = true;
  updateScreen();
}

function compute(a, operator, b) {
  switch (operator) {
    case ADD:
      return a + b;

    case SUBTRACT:
      return a - b;

    case MULTIPLY:
      return a * b;

    case DIVIDE:
      if (b === 0) return null;
      return a / b;

    default:
      return b;
  }
}

function formatResult(value) {
  if (!Number.isFinite(value)) return 'Error';

  const rounded = Math.round(value * 1e10) / 1e10;
  return String(rounded);
}

function inputDigit(digit) {
  if (shouldResetDisplay) {
    currentValue = digit;
    shouldResetDisplay = false;
  } else if (currentValue === '0') {
    currentValue = digit;
  } else {
    currentValue += digit;
  }

  updateScreen();
}

function inputDecimal() {
  if (shouldResetDisplay) {
    currentValue = '0.';
    shouldResetDisplay = false;
  } else if (!currentValue.includes('.')) {
    currentValue += '.';
  }

  updateScreen();
}

function inputPercent() {
  const value = parseFloat(currentValue);

  if (!Number.isFinite(value)) return;

  if (currentOperator !== null && storedValue !== null) {
    const base = parseFloat(storedValue);
    const percentage = currentOperator === ADD || currentOperator === SUBTRACT
      ? base * value / 100
      : value / 100;
    const result = compute(base, currentOperator, percentage);

    if (result === null) {
      showError('Cannot divide by 0');
      return;
    }

    history.textContent = `${storedValue} ${currentOperator} ${currentValue}% =`;
    currentValue = formatResult(result);
    storedValue = null;
    currentOperator = null;
    shouldResetDisplay = true;
  } else {
    currentValue = formatResult(value / 100);
    shouldResetDisplay = true;
  }

  updateScreen();
}

function chooseOperator(operator) {
  if (currentOperator !== null && !shouldResetDisplay) {
    evaluate(true);
  }

  storedValue = currentValue;
  currentOperator = operator;
  shouldResetDisplay = true;

  updateScreen();
}

function evaluate(keepExpression = false) {
  if (currentOperator === null || storedValue === null) return;

  const a = parseFloat(storedValue);
  const b = parseFloat(currentValue);

  const result = compute(a, currentOperator, b);

  if (result === null) {
    showError('Cannot divide by 0');
    return;
  }

  const usedOperator = currentOperator;

  currentValue = formatResult(result);

  if (keepExpression) {
    storedValue = currentValue;
    shouldResetDisplay = true;
  } else {
    history.textContent = `${a} ${usedOperator} ${b} =`;
    storedValue = null;
    currentOperator = null;
    shouldResetDisplay = true;
  }

  updateScreen();
}

function clearAll() {
  currentValue = '0';
  storedValue = null;
  currentOperator = null;
  shouldResetDisplay = false;
  history.textContent = '\u00A0';
  updateScreen();
}

function backspace() {
  if (shouldResetDisplay) return;

  currentValue = currentValue.slice(0, -1);

  if (currentValue === '') {
    currentValue = '0';
  }

  updateScreen();
}

document.querySelectorAll('.key').forEach((key) => {
  key.addEventListener('click', () => {
    const { action, digit, operator } = key.dataset;

    if (digit !== undefined) {
      inputDigit(digit);
      return;
    }

    switch (action) {
      case 'decimal':
        inputDecimal();
        break;

      case 'percent':
        inputPercent();
        break;

      case 'operator':
        chooseOperator(operator);
        break;

      case 'equals':
        evaluate();
        break;

      case 'clear':
        clearAll();
        break;

      case 'backspace':
        backspace();
        break;
    }
  });
});

const KEYBOARD_MAP = {
  '/': DIVIDE,
  '*': MULTIPLY,
  '-': SUBTRACT,
  '+': ADD,
  Enter: 'equals',
  '=': 'equals',
  Escape: 'clear',
  Backspace: 'backspace',
  '.': 'decimal',
  ',': 'decimal',
  '%': 'percent'
};

document.addEventListener('keydown', (event) => {
  if (event.key >= '0' && event.key <= '9') {
    inputDigit(event.key);
    return;
  }

  const mapped = KEYBOARD_MAP[event.key];

  if (mapped === undefined) return;

  event.preventDefault();

  if (OPERATORS.includes(mapped)) {
    chooseOperator(mapped);
  } else if (mapped === 'equals') {
    evaluate();
  } else if (mapped === 'clear') {
    clearAll();
  } else if (mapped === 'backspace') {
    backspace();
  } else if (mapped === 'decimal') {
    inputDecimal();
  } else if (mapped === 'percent') {
    inputPercent();
  }
});

updateScreen();