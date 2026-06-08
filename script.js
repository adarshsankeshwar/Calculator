/* ===================================
   MODERN CALCULATOR - JAVASCRIPT
   ===================================
   Features:
   - Complete calculator functionality
   - Error handling and validation
   - Keyboard support
   - Dark/Light mode toggle
   - Calculation history with timestamps
   - Modern UI interactions
   =================================== */

// ========== CALCULATOR CLASS ==========
/**
 * Calculator class handles all calculation logic
 * Encapsulates: display management, expression validation, calculation, history
 */
class Calculator {
    constructor() {
        // DOM Elements
        this.displayInput = document.getElementById('display');
        this.errorMessage = document.getElementById('errorMessage');
        this.historyList = document.getElementById('historyList');
        this.clearHistoryBtn = document.getElementById('clearHistoryBtn');
        this.themeToggle = document.getElementById('themeToggle');

        // Calculator State
        this.currentInput = '';
        this.previousInput = '';
        this.operator = null;
        this.history = JSON.parse(localStorage.getItem('calculatorHistory')) || [];
        this.isDarkMode = JSON.parse(localStorage.getItem('isDarkMode')) ?? false;

        // Initialize
        this.init();
    }

    /**
     * Initialize calculator: setup event listeners and restore state
     */
    init() {
        this.setupEventListeners();
        this.restoreTheme();
        this.updateHistoryDisplay();
        this.updateDisplay();
    }

    /**
     * Setup all event listeners for buttons and keyboard input
     */
    setupEventListeners() {
        // Number Buttons
        document.querySelectorAll('[data-number]').forEach(btn => {
            btn.addEventListener('click', () => this.handleNumber(btn.dataset.number));
        });

        // Operator Buttons
        document.querySelectorAll('[data-operator]').forEach(btn => {
            btn.addEventListener('click', () => this.handleOperator(btn.dataset.operator));
        });

        // Action Buttons
        document.querySelector('[data-action="clear"]').addEventListener('click', () => this.handleClear());
        document.querySelector('[data-action="delete"]').addEventListener('click', () => this.handleDelete());
        document.querySelector('[data-action="decimal"]').addEventListener('click', () => this.handleDecimal());
        document.querySelector('[data-action="equals"]').addEventListener('click', () => this.handleEquals());
        document.querySelector('[data-action="percent"]').addEventListener('click', () => this.handlePercent());

        // History
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());

        // Theme Toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Keyboard Support
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    /**
     * Handle number button clicks
     * @param {string} num - The number pressed (0-9)
     */
    handleNumber(num) {
        // Prevent leading zeros (except for 0.)
        if (this.currentInput === '0' && num === '0') return;
        if (this.currentInput === '0' && num !== '.') {
            this.currentInput = num;
        } else {
            // Limit input length to prevent overflow
            if (this.currentInput.length < 15) {
                this.currentInput += num;
            }
        }
        this.clearError();
        this.updateDisplay();
    }

    /**
     * Handle operator button clicks (+, -, *, /)
     * @param {string} op - The operator (+, -, *, /)
     */
    handleOperator(op) {
        // Validate current input
        if (this.currentInput === '' && this.previousInput === '') {
            this.showError('Please enter a number first');
            return;
        }

        // If there's already an operator, calculate first
        if (this.operator !== null && this.currentInput !== '') {
            this.calculate();
        }

        this.previousInput = this.currentInput || this.previousInput;
        this.operator = op;
        this.currentInput = '';
        this.clearError();
        this.updateDisplay();
    }

    /**
     * Handle decimal point button
     */
    handleDecimal() {
        // Prevent multiple decimal points
        if (this.currentInput.includes('.')) {
            this.showError('A decimal point is already present');
            return;
        }

        // If input is empty, start with "0."
        if (this.currentInput === '') {
            this.currentInput = '0';
        }

        this.currentInput += '.';
        this.clearError();
        this.updateDisplay();
    }

    /**
     * Handle delete (backspace) button
     */
    handleDelete() {
        if (this.currentInput !== '') {
            this.currentInput = this.currentInput.slice(0, -1);
            this.clearError();
            this.updateDisplay();
        }
    }

    /**
     * Handle clear button - reset calculator
     */
    handleClear() {
        this.currentInput = '';
        this.previousInput = '';
        this.operator = null;
        this.clearError();
        this.updateDisplay();
    }

    /**
     * Handle equals button - perform calculation
     */
    handleEquals() {
        if (this.operator === null || this.previousInput === '' || this.currentInput === '') {
            this.showError('Invalid calculation');
            return;
        }

        this.calculate();
        this.recordHistory();
    }

    /**
     * Handle percentage operation
     */
    handlePercent() {
        if (this.currentInput === '' && this.previousInput === '') {
            this.showError('Please enter a number first');
            return;
        }

        let value = parseFloat(this.currentInput || this.previousInput);

        // Validate number
        if (isNaN(value)) {
            this.showError('Invalid number');
            return;
        }

        // Calculate percentage
        value = value / 100;

        // If there's a previous input and operator, apply percentage to result
        if (this.previousInput !== '' && this.operator !== null && this.currentInput !== '') {
            let result = this.performCalculation(
                parseFloat(this.previousInput),
                value,
                this.operator
            );
            this.currentInput = this.formatResult(result);
        } else {
            this.currentInput = this.formatResult(value);
        }

        this.clearError();
        this.updateDisplay();
    }

    /**
     * Perform the actual calculation based on operator
     * @param {number} prev - Previous input number
     * @param {number} curr - Current input number
     * @param {string} op - Operator
     * @returns {number} Calculation result
     */
    performCalculation(prev, curr, op) {
        switch (op) {
            case '+':
                return prev + curr;
            case '-':
                return prev - curr;
            case '*':
                return prev * curr;
            case '/':
                // Prevent division by zero
                if (curr === 0) {
                    this.showError('Cannot divide by zero');
                    throw new Error('Division by zero');
                }
                return prev / curr;
            default:
                return curr;
        }
    }

    /**
     * Calculate the result and update display
     */
    calculate() {
        if (this.operator === null || this.previousInput === '') {
            return;
        }

        try {
            const prev = parseFloat(this.previousInput);
            const curr = parseFloat(this.currentInput || this.previousInput);

            // Validate numbers
            if (isNaN(prev) || isNaN(curr)) {
                this.showError('Invalid number');
                return;
            }

            const result = this.performCalculation(prev, curr, this.operator);

            // Reset state
            this.currentInput = this.formatResult(result);
            this.previousInput = '';
            this.operator = null;
            this.clearError();
            this.updateDisplay();
        } catch (error) {
            // Error already shown in performCalculation
            this.currentInput = '';
            this.previousInput = '';
            this.operator = null;
        }
    }

    /**
     * Format result: remove trailing zeros and limit decimal places
     * @param {number} num - Number to format
     * @returns {string} Formatted number
     */
    formatResult(num) {
        // Handle very large or very small numbers
        if (Math.abs(num) > 1e10 || (Math.abs(num) < 1e-10 && num !== 0)) {
            return num.toExponential(6);
        }

        // Round to 10 decimal places to avoid floating point errors
        const rounded = Math.round(num * 1e10) / 1e10;

        // Convert to string and remove trailing zeros
        let result = rounded.toString();

        // Handle decimal numbers
        if (result.includes('.')) {
            result = result.replace(/\.?0+$/, '');
        }

        return result;
    }

    /**
     * Handle keyboard input
     * @param {KeyboardEvent} e - Keyboard event
     */
    handleKeyboard(e) {
        // Prevent default behavior for calculator keys
        if (/^[0-9+\-*/.=]$|Backspace|Enter|Escape|%/.test(e.key)) {
            e.preventDefault();
        }

        // Number keys (0-9)
        if (/^[0-9]$/.test(e.key)) {
            this.handleNumber(e.key);
        }

        // Operators
        if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
            this.handleOperator(e.key);
        }

        // Decimal
        if (e.key === '.') {
            this.handleDecimal();
        }

        // Equals (Enter or =)
        if (e.key === 'Enter' || e.key === '=') {
            this.handleEquals();
        }

        // Delete (Backspace)
        if (e.key === 'Backspace') {
            this.handleDelete();
        }

        // Clear (Escape or C)
        if (e.key === 'Escape' || e.key.toUpperCase() === 'C') {
            this.handleClear();
        }

        // Percentage
        if (e.key === '%') {
            this.handlePercent();
        }
    }

    /**
     * Update the display with current input or previous calculation
     */
    updateDisplay() {
        let displayText = this.currentInput;

        // Show the full expression if there's an operator
        if (this.operator !== null) {
            displayText = `${this.previousInput} ${this.getOperatorSymbol(this.operator)} ${this.currentInput}`;
        } else if (this.previousInput !== '' && this.operator === null) {
            // After calculation, show the result
            displayText = this.currentInput || this.previousInput;
        }

        this.displayInput.value = displayText || '0';
    }

    /**
     * Get symbol representation of operator
     * @param {string} op - Operator
     * @returns {string} Operator symbol
     */
    getOperatorSymbol(op) {
        const symbols = {
            '+': '+',
            '-': '−',
            '*': '×',
            '/': '÷'
        };
        return symbols[op] || op;
    }

    /**
     * Show error message to user
     * @param {string} message - Error message
     */
    showError(message) {
        this.errorMessage.textContent = message;
        this.errorMessage.classList.remove('hidden');
    }

    /**
     * Clear error message
     */
    clearError() {
        this.errorMessage.textContent = '';
        this.errorMessage.classList.add('hidden');
    }

    /**
     * Record calculation to history
     */
    recordHistory() {
        const calculation = `${this.previousInput} ${this.getOperatorSymbol(this.operator)} ${this.currentInput}`;
        const result = this.displayInput.value;
        const timestamp = new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });

        const historyEntry = {
            calculation,
            result,
            timestamp,
            id: Date.now()
        };

        this.history.unshift(historyEntry);

        // Keep only last 50 items
        if (this.history.length > 50) {
            this.history.pop();
        }

        this.saveHistory();
        this.updateHistoryDisplay();
    }

    /**
     * Save history to localStorage
     */
    saveHistory() {
        localStorage.setItem('calculatorHistory', JSON.stringify(this.history));
    }

    /**
     * Clear all history
     */
    clearHistory() {
        if (this.history.length === 0) return;

        if (confirm('Are you sure you want to clear all history?')) {
            this.history = [];
            this.saveHistory();
            this.updateHistoryDisplay();
        }
    }

    /**
     * Update history display in the sidebar
     */
    updateHistoryDisplay() {
        if (this.history.length === 0) {
            this.historyList.innerHTML = '<p class="history-empty">No calculations yet</p>';
            return;
        }

        this.historyList.innerHTML = this.history.map(entry => `
            <div class="history-item" data-id="${entry.id}">
                <div class="history-calculation">${this.escapeHtml(entry.calculation)}</div>
                <div class="history-result">= ${this.escapeHtml(entry.result)}</div>
                <div class="history-time">${entry.timestamp}</div>
            </div>
        `).join('');

        // Add click listeners to history items
        document.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                const id = item.dataset.id;
                const entry = this.history.find(h => h.id == id);
                if (entry) {
                    this.currentInput = entry.result;
                    this.previousInput = '';
                    this.operator = null;
                    this.clearError();
                    this.updateDisplay();
                }
            });
        });
    }

    /**
     * Escape HTML to prevent XSS attacks
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Toggle dark/light mode
     */
    toggleTheme() {
        this.isDarkMode = !this.isDarkMode;
        document.body.classList.toggle('dark-mode', this.isDarkMode);
        this.updateThemeIcon();
        localStorage.setItem('isDarkMode', JSON.stringify(this.isDarkMode));
    }

    /**
     * Restore theme from localStorage
     */
    restoreTheme() {
        if (this.isDarkMode) {
            document.body.classList.add('dark-mode');
        }
        this.updateThemeIcon();
    }

    /**
     * Update theme icon based on current mode
     */
    updateThemeIcon() {
        const icon = document.querySelector('.theme-icon');
        icon.textContent = this.isDarkMode ? '☀️' : '🌙';
    }
}

// ========== INITIALIZE CALCULATOR ON DOM READY ==========
/**
 * Wait for DOM to be fully loaded before initializing calculator
 */
document.addEventListener('DOMContentLoaded', () => {
    const calculator = new Calculator();

    // Log initialization (for debugging)
    console.log('Calculator initialized successfully');
    console.log('Features: Keyboard support, Dark mode, History with timestamps');
});

// ========== ERROR HANDLING ==========
/**
 * Global error handler for unhandled exceptions
 */
window.addEventListener('error', (e) => {
    console.error('An error occurred:', e.error);
    // Gracefully handle errors without breaking the calculator
});
