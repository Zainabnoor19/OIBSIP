
// Getting HTML Elements
const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const buttons = document.querySelectorAll(".buttons button");

// Calculator Expression
let expression = "";
let justCalculated = false;


// Update Display
function updateDisplay() {
    expressionDisplay.textContent = expression || "0";
}


// Check Operators
function isOperator(value) {
    return ["+", "-", "*", "/"].includes(value);
}


// Handle Number and Operator Buttons
function addValue(value) {

    // Start a new calculation after getting a result
    if (justCalculated) {
        if (!isOperator(value)) {
            expression = "";
        }

        justCalculated = false;
    }

    // Prevent multiple operators together
    const lastCharacter = expression.slice(-1);

    if (isOperator(value)) {

        if (expression === "" && value !== "-") {
            return;
        }

        if (isOperator(lastCharacter)) {

            // Allow negative numbers after another operator
            if (value === "-" && lastCharacter !== "-") {
                expression += value;
            } else if (expression.length > 1) {
                expression = expression.slice(0, -1) + value;
            } else {
                return;
            }

        } else {
            expression += value;
        }

    } else {
        expression += value;
    }

    resultDisplay.textContent = expression;
    updateDisplay();
}


// Handle Decimal Point
function addDecimal() {

    if (justCalculated) {
        expression = "";
        justCalculated = false;
    }

    const lastNumber = expression.split(/[+\-*/]/).pop();

    // Only one decimal in each number
    if (lastNumber.includes(".")) {
        return;
    }

    if (expression === "" || isOperator(expression.slice(-1))) {
        expression += "0.";
    } else {
        expression += ".";
    }

    resultDisplay.textContent = expression;
    updateDisplay();
}


// Custom Calculator Logic (No eval)
function calculateExpression(input) {

    const tokens = input.match(/\d*\.?\d+|[+\-*/]/g);

    if (!tokens || tokens.join("") !== input) {
        throw new Error("Invalid expression");
    }

    let position = 0;

    // Handle numbers and negative numbers
    function parseFactor() {

        if (tokens[position] === "-") {
            position++;
            return -parseFactor();
        }

        if (tokens[position] === "+") {
            position++;
            return parseFactor();
        }

        const number = parseFloat(tokens[position]);

        if (!Number.isFinite(number)) {
            throw new Error("Invalid expression");
        }

        position++;

        return number;
    }

    // Multiplication and Division
    function parseTerm() {

        let value = parseFactor();

        while (
            tokens[position] === "*" ||
            tokens[position] === "/"
        ) {

            const operator = tokens[position];
            position++;

            const nextValue = parseFactor();

            if (operator === "*") {
                value *= nextValue;
            } else {

                if (nextValue === 0) {
                    throw new Error("Cannot divide by zero");
                }

                value /= nextValue;
            }
        }

        return value;
    }

    // Addition and Subtraction
    function parseExpression() {

        let value = parseTerm();

        while (
            tokens[position] === "+" ||
            tokens[position] === "-"
        ) {

            const operator = tokens[position];
            position++;

            const nextValue = parseTerm();

            if (operator === "+") {
                value += nextValue;
            } else {
                value -= nextValue;
            }
        }

        return value;
    }

    const answer = parseExpression();

    if (position !== tokens.length || !Number.isFinite(answer)) {
        throw new Error("Invalid expression");
    }

    return answer;
}


// Calculate Result
function calculate() {

    if (expression === "") {
        return;
    }

    try {

        const answer = calculateExpression(expression);

        const formattedAnswer = Number(answer.toPrecision(12));

        expressionDisplay.textContent = expression;
        resultDisplay.textContent = formattedAnswer;

        expression = String(formattedAnswer);
        justCalculated = true;

    } catch (error) {

        resultDisplay.textContent =
            error.message === "Cannot divide by zero"
                ? "Cannot divide by zero"
                : "Invalid Expression";

        justCalculated = true;
    }
}


// Clear Calculator
function clearCalculator() {

    expression = "";
    justCalculated = false;

    expressionDisplay.textContent = "0";
    resultDisplay.textContent = "0";
}


// Delete Last Character
function deleteLastCharacter() {

    if (justCalculated) {
        clearCalculator();
        return;
    }

    expression = expression.slice(0, -1);

    resultDisplay.textContent = expression || "0";

    updateDisplay();
}


// Event Listeners for All Buttons
buttons.forEach(function(button) {

    button.addEventListener("click", function() {

        const value = button.dataset.value;
        const action = button.dataset.action;

        if (value !== undefined) {
            addValue(value);
        }

        if (action === "decimal") {
            addDecimal();
        }

        if (action === "clear") {
            clearCalculator();
        }

        if (action === "delete") {
            deleteLastCharacter();
        }

        if (action === "calculate") {
            calculate();
        }

    });

});
