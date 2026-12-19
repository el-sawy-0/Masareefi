"use strict";

const EXPENSES_KEY = "masareefiExpenses";
const BUDGET_KEY = "masareefiMonthlyBudget";

function getExpenses() {
  try {
    const savedExpenses = JSON.parse(
      localStorage.getItem(EXPENSES_KEY) || "[]",
    );
    const expenses = [];

    if (!Array.isArray(savedExpenses)) return expenses;

    for (let i = 0; i < savedExpenses.length; i++) {
      const expense = savedExpenses[i];
      if (
        expense &&
        typeof expense.id === "string" &&
        Number(expense.amount) > 0 &&
        typeof expense.category === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(expense.date)
      ) {
        expenses.push(expense);
      }
    }

    return expenses;
  } catch (error) {
    return [];
  }
}

function saveExpenses(expenses) {
  try {
    localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
    return true;
  } catch (error) {
    return false;
  }
}

function getBudget() {
  try {
    const budget = Number(JSON.parse(localStorage.getItem(BUDGET_KEY)));
    if (budget > 0 && isFinite(budget)) return budget;
  } catch (error) {
    // Use the empty budget message if the saved value is not valid JSON.
  }
  return null;
}

function formatMoney(amount) {
  return Number(amount).toFixed(2) + " EGP";
}

function getCurrentMonth() {
  const date = new Date();
  let month = date.getMonth() + 1;
  if (month < 10) month = "0" + month;
  return date.getFullYear() + "-" + month;
}

function getToday() {
  const date = new Date();
  let month = date.getMonth() + 1;
  let day = date.getDate();
  if (month < 10) month = "0" + month;
  if (day < 10) day = "0" + day;
  return date.getFullYear() + "-" + month + "-" + day;
}

function getMonthlyTotal(expenses, month) {
  let total = 0;
  for (let i = 0; i < expenses.length; i++) {
    if (expenses[i].date.slice(0, 7) === month) {
      total += Number(expenses[i].amount);
    }
  }
  return total;
}

function createCell(text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  return cell;
}

function renderDashboard() {
  const totalElement = document.getElementById("month-total");
  if (!totalElement) return;

  const expenses = getExpenses();
  const thisMonth = getCurrentMonth();
  const monthlyTotal = getMonthlyTotal(expenses, thisMonth);
  totalElement.textContent = formatMoney(monthlyTotal);

  const budget = getBudget();
  const remainingElement = document.getElementById("remaining-budget");
  if (budget === null) {
    remainingElement.textContent = "No budget set yet";
  } else {
    remainingElement.textContent = formatMoney(budget - monthlyTotal);
  }

  const recentList = document.getElementById("recent-list");
  const emptyMessage = document.getElementById("dashboard-empty");
  recentList.textContent = "";
  let count = 0;

  // Expenses are added to the end of the array, so count backwards.
  for (let i = expenses.length - 1; i >= 0 && count < 5; i--) {
    const expense = expenses[i];
    const row = document.createElement("div");
    const details = document.createElement("div");
    const category = document.createElement("strong");
    const note = document.createElement("small");
    const amount = document.createElement("strong");

    row.className = "expense-item";
    category.textContent = expense.category;
    note.textContent = expense.date;
    if (expense.note) note.textContent += " — " + expense.note;
    amount.textContent = formatMoney(expense.amount);

    details.appendChild(category);
    details.appendChild(note);
    row.appendChild(details);
    row.appendChild(amount);
    recentList.appendChild(row);
    count++;
  }

  emptyMessage.hidden = count > 0;
}

function setupExpenseForm() {
  const form = document.getElementById("expense-form");
  if (!form) return;

  const dateInput = document.getElementById("date");
  dateInput.value = getToday();

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const amount = Number(document.getElementById("amount").value);
    const category = document.getElementById("category").value;
    const date = dateInput.value;
    const note = document.getElementById("note").value.trim();
    const feedback = document.getElementById("form-feedback");

    if (!isFinite(amount) || amount <= 0 || category === "" || date === "") {
      feedback.textContent =
        "Enter an amount greater than zero, and choose a category and date.";
      feedback.className = "feedback error";
      return;
    }

    const expenses = getExpenses();
    expenses.push({
      id: String(Date.now()) + "-" + Math.random(),
      amount: amount,
      category: category,
      date: date,
      note: note,
    });

    if (saveExpenses(expenses)) {
      form.reset();
      dateInput.value = getToday();
      feedback.textContent = "Expense saved. You can find it in Transactions.";
      feedback.className = "feedback";
    } else {
      feedback.textContent = "The expense could not be saved in this browser.";
      feedback.className = "feedback error";
    }
  });
}

function setupTransactions() {
  const tableBody = document.getElementById("transactions-body");
  if (!tableBody) return;

  const categoryFilter = document.getElementById("category-filter");
  const emptyMessage = document.getElementById("transactions-empty");

  function showTransactions() {
    const expenses = getExpenses();
    tableBody.textContent = "";
    let count = 0;

    for (let i = expenses.length - 1; i >= 0; i--) {
      const expense = expenses[i];
      if (
        categoryFilter.value !== "" &&
        categoryFilter.value !== expense.category
      ) {
        continue;
      }

      const row = document.createElement("tr");
      row.appendChild(createCell(expense.date));
      row.appendChild(createCell(expense.category));
      row.appendChild(createCell(formatMoney(expense.amount)));
      row.appendChild(createCell(expense.note || "—"));

      const actionCell = document.createElement("td");
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "Delete";
      deleteButton.setAttribute(
        "aria-label",
        "Delete " + expense.category + " expense",
      );
      deleteButton.addEventListener("click", function () {
        if (!window.confirm("Are you sure you want to delete this expense?")) {
          return;
        }

        const allExpenses = getExpenses();
        for (let j = 0; j < allExpenses.length; j++) {
          if (allExpenses[j].id === expense.id) {
            allExpenses.splice(j, 1);
            break;
          }
        }

        if (saveExpenses(allExpenses)) showTransactions();
      });

      actionCell.appendChild(deleteButton);
      row.appendChild(actionCell);
      tableBody.appendChild(row);
      count++;
    }

    emptyMessage.hidden = count > 0;
  }

  categoryFilter.addEventListener("change", showTransactions);
  showTransactions();
}

function updateBudgetSummary(budget) {
  const spending = getMonthlyTotal(getExpenses(), getCurrentMonth());
  const spendingElement = document.getElementById("budget-spending");
  if (!spendingElement) return;

  document.getElementById("budget-spending").textContent =
    formatMoney(spending);
  const remaining = document.getElementById("budget-left");
  const progress = document.getElementById("budget-progress");
  const progressLabel = document.getElementById("budget-progress-label");

  if (budget === null) {
    remaining.textContent = "No budget set yet";
    progress.value = 0;
    progressLabel.textContent = "Save a budget to see your progress.";
    return;
  }

  remaining.textContent = formatMoney(budget - spending);
  const percentage = Math.round((spending / budget) * 100);
  progress.value = Math.min(percentage, 100);
  progressLabel.textContent =
    "You have used " + percentage + "% of your budget.";
}

function setupBudgetForm() {
  const form = document.getElementById("budget-form");
  const input = document.getElementById("budget-amount");
  const budget = getBudget();
  if (budget !== null && input) input.value = budget;
  updateBudgetSummary(budget);
  if (!form) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const amount = Number(input.value);
    const feedback = document.getElementById("budget-feedback");

    if (!isFinite(amount) || amount <= 0) {
      feedback.textContent = "Enter an amount greater than zero.";
      feedback.className = "feedback error";
      return;
    }

    try {
      localStorage.setItem(BUDGET_KEY, JSON.stringify(amount));
      feedback.textContent = "Budget saved.";
      feedback.className = "feedback";
      updateBudgetSummary(amount);
    } catch (error) {
      feedback.textContent = "The budget could not be saved in this browser.";
      feedback.className = "feedback error";
    }
  });
}

function setupReport() {
  const monthInput = document.getElementById("report-month");
  if (!monthInput) return;
  monthInput.value = getCurrentMonth();

  function drawReport() {
    const expenses = getExpenses();
    const totals = {};
    const categories = [];
    let monthlyTotal = 0;

    for (let i = 0; i < expenses.length; i++) {
      const expense = expenses[i];
      if (expense.date.slice(0, 7) === monthInput.value) {
        if (totals[expense.category] === undefined) {
          totals[expense.category] = 0;
          categories.push(expense.category);
        }
        totals[expense.category] += Number(expense.amount);
        monthlyTotal += Number(expense.amount);
      }
    }

    document.getElementById("report-total").textContent =
      "Total: " + formatMoney(monthlyTotal);
    const tableBody = document.getElementById("report-body");
    const emptyMessage = document.getElementById("report-empty");
    tableBody.textContent = "";

    for (let i = 0; i < categories.length; i++) {
      const category = categories[i];
      const amount = totals[category];
      const percentage = Math.round((amount / monthlyTotal) * 100);
      const row = document.createElement("tr");
      row.appendChild(createCell(category));
      row.appendChild(createCell(formatMoney(amount)));

      const barCell = document.createElement("td");
      const barTrack = document.createElement("div");
      const bar = document.createElement("div");
      barTrack.className = "bar-track";
      barTrack.setAttribute("role", "img");
      barTrack.setAttribute("aria-label", percentage + "%");
      bar.className = "bar-fill";
      bar.style.width = percentage + "%";
      barTrack.appendChild(bar);
      barCell.appendChild(barTrack);
      row.appendChild(barCell);
      tableBody.appendChild(row);
    }

    emptyMessage.hidden = categories.length > 0;
  }

  monthInput.addEventListener("change", drawReport);
  drawReport();
}

document.addEventListener("DOMContentLoaded", function () {
  renderDashboard();
  setupExpenseForm();
  setupTransactions();
  setupBudgetForm();
  setupReport();
});
