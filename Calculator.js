
const result = document.getElementById("result");
const previous = document.getElementById("previous");
const historyList = document.getElementById("historyList");
const Dbutton = document.getElementById("Dbutton");


function clearHistory() {
   // history = [];
    historyList.innerHTML = "No history yet";
}


let expression = "";
let isDegree = true;
let history = [];

function append(value) {
    expression += value;
    result.value = expression;
}

function clearDisplay() {
    expression = "";
    result.value = "0";
    previous.textContent = "";
}

function deleteLast() {
    expression = expression.slice(0, -1);
    result.value = expression || "0";
}

function toggleMode() {
    isDegree = !isDegree;
    document.querySelector(".mode").textContent =
        isDegree ? "DEG" : "RAD";
}

function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) {
        throw new Error("Invalid factorial");
    }

    let answer = 1;
    for (let i = 2; i <= n; i++) {
        answer *= i;
    }
    return answer;
}

function calculate() {
    try {
        let exp = expression;

        if (!exp) return;

        // Replace mathematical symbols
        exp = exp.replace(/pi/g, "Math.PI");
        exp = exp.replace(/\be\b/g, "Math.E");

        exp = exp.replace(/sqrt\(/g, "Math.sqrt(");
        exp = exp.replace(/log\(/g, "Math.log10(");
        exp = exp.replace(/ln\(/g, "Math.log(");

        exp = exp.replace(/sin\(/g,
            isDegree ? "Math.sin(Math.PI/180*(" : "Math.sin(");

        exp = exp.replace(/cos\(/g,
            isDegree ? "Math.cos(Math.PI/180*(" : "Math.cos(");

        exp = exp.replace(/tan\(/g,
            isDegree ? "Math.tan(Math.PI/180*(" : "Math.tan(");

        // Close DEG function parentheses
        if (isDegree) {
            exp = exp.replace(
                /Math\.(sin|cos|tan)\(Math\.PI\/180\*\(/g,
                "Math.$1(Math.PI/180*("
            );
            exp = exp.replace(
                /Math\.(sin|cos|tan)\(Math\.PI\/180\*\(([^()]*)\)/g,
                "Math.$1(Math.PI/180*($2))"
            );
        }

        // Power
        exp = exp.replace(/\^/g, "**");

        // Factorial (simple numeric operands)
        exp = exp.replace(/(\d+(?:\.\d+)?)!/g,
            (_, n) => factorial(Number(n)));

        // Percentage
        exp = exp.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");

        // Validate expression before evaluation
        if (!/^[0-9+\-*/().\s*MathPIE]+$/.test(exp)) {
            throw new Error("Invalid expression");
        }

        const answer = Function('"use strict"; return (' + exp + ')')();

        if (!Number.isFinite(answer)) {
            throw new Error("Math error");
        }

        previous.textContent = expression + " =";
        result.value = Number(answer.toPrecision(12)).toString();

        history.unshift(expression + " = " + result.value);
        historyList.innerHTML = history.slice(0, 10)
            .map(item => `<div class="history-item">${item}</div>`)
            .join("");

        expression = result.value;

    } catch (error) {
        result.value = "Error";
        expression = "";
    }
}

// Keyboard support
document.addEventListener("keydown", (event) => {
    if (/^[0-9.+\-*/()%]$/.test(event.key)) {
        append(event.key);
    } else if (event.key === "Enter") {
        calculate();
    } else if (event.key === "Backspace") {
        deleteLast();
    } else if (event.key === "Escape") {
        clearDisplay();
    }
});
