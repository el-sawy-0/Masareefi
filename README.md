# Masareefi

A simple expense tracker for recording expenses in Egyptian pounds. It is built with plain HTML, CSS, and vanilla JavaScript.

## Run the project

Open PowerShell in the project folder and start a local web server. For example, if Python is installed:

```powershell
py -m http.server 8000
```

Then open `http://localhost:8000` in your browser. Press `Ctrl+C` in PowerShell to stop the server. You can also use the Live Server extension in VS Code.

## Pages

- `index.html`: Shows this month's total expenses, the remaining budget, and the five most recent expenses.
- `add.html`: Adds an amount, category, date, and optional note.
- `transactions.html`: Lists expenses, filters them by category, and deletes an expense after confirmation.
- `budget.html`: Saves one monthly budget and compares it with this month's spending.
- `reports.html`: Lets you choose a month and shows each category's total and share.
- `about.html`: Explains the project.

## What happens after clicking Save?

When you click **Save Expense**, JavaScript checks that the amount is greater than zero and that a category and date are selected. It adds an expense object to the expenses array, converts the array to JSON, and saves it in `localStorage` under the `masareefiExpenses` key. The transactions page reads that key, parses the JSON back into an array, and displays each value using safe HTML elements. Open the transactions page or refresh it to see the latest data. The data stays in the same browser on the same device.

The budget is stored separately as a JSON number under the `masareefiMonthlyBudget` key. The project has no sample data and does not require personal information.

