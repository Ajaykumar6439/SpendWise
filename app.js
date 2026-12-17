const form = document.getElementById("transactionForm");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");

const balanceDisplay = document.getElementById("balance");
const incomeDisplay = document.getElementById("income");
const expenseDisplay = document.getElementById("expense");

const transactionList = document.getElementById("transactionList");
const categorySummary = document.getElementById("categorySummary");
const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");
const clearAll = document.getElementById("clearAll");
const submitButton = document.getElementById("submitButton");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

let editingId = null;

// Set today's date
date.value = new Date().toISOString().split("T")[0];

// Add or Update Transaction
form.addEventListener("submit", function (event) {
  event.preventDefault();

  const transaction = {
    id: editingId || Date.now(),
    description: description.value.trim(),
    amount: Number(amount.value),
    type: type.value,
    category: category.value,
    date: date.value,
  };

  if (!transaction.description || transaction.amount <= 0) {
    alert("Please enter valid details");
    return;
  }

  if (editingId !== null) {
    transactions = transactions.map(function (item) {
      return item.id === editingId ? transaction : item;
    });
  } else {
    transactions.push(transaction);
  }

  saveTransactions();
  form.reset();

  editingId = null;
  submitButton.textContent = "Add Transaction";
  date.value = new Date().toISOString().split("T")[0];

  updateDisplay();
});

// Save Data
function saveTransactions() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Update Dashboard
function updateDisplay() {
  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach(function (transaction) {
    if (transaction.type === "income") {
      totalIncome += transaction.amount;
    } else {
      totalExpense += transaction.amount;
    }
  });

  const balance = totalIncome - totalExpense;

  balanceDisplay.textContent = "₹" + balance.toFixed(2);
  incomeDisplay.textContent = "₹" + totalIncome.toFixed(2);
  expenseDisplay.textContent = "₹" + totalExpense.toFixed(2);

  displayCategories();
  displayTransactions();
}

// Category Summary
function displayCategories() {
  categorySummary.innerHTML = "";

  const totals = {};

  transactions.forEach(function (transaction) {
    if (transaction.type === "expense") {
      const name = transaction.category || "Other";

      totals[name] = (totals[name] || 0) + transaction.amount;
    }
  });

  if (Object.keys(totals).length === 0) {
    categorySummary.textContent = "No expenses yet.";
    return;
  }

  for (const name in totals) {
    const item = document.createElement("div");
    item.className = "category-item";

    const categoryName = document.createElement("span");
    categoryName.textContent = name;

    const categoryAmount = document.createElement("strong");
    categoryAmount.textContent = "₹" + totals[name].toFixed(2);

    item.appendChild(categoryName);
    item.appendChild(categoryAmount);

    categorySummary.appendChild(item);
  }
}

// Display Transactions
function displayTransactions() {
  transactionList.innerHTML = "";

  const searchText = searchInput.value.toLowerCase();
  const selectedType = filterType.value;

  const filteredTransactions = transactions.filter(function (transaction) {
    const matchesSearch = transaction.description
      .toLowerCase()
      .includes(searchText);

    const matchesType =
      selectedType === "all" || transaction.type === selectedType;

    return matchesSearch && matchesType;
  });

  if (filteredTransactions.length === 0) {
    transactionList.innerHTML = "<li>No transactions found.</li>";
    return;
  }

  filteredTransactions.forEach(function (transaction) {
    const li = document.createElement("li");
    li.className = "transaction-item";

    const details = document.createElement("div");
    details.className = "transaction-details";

    const title = document.createElement("strong");
    title.textContent = transaction.description;

    const info = document.createElement("p");
    info.textContent =
      (transaction.category || "Other") +
      " | " +
      (transaction.date || "No date");

    const money = document.createElement("div");
    money.className =
      "transaction-amount " +
      (transaction.type === "income" ? "income-text" : "expense-text");

    money.textContent =
      (transaction.type === "income" ? "+₹" : "-₹") +
      transaction.amount.toFixed(2);

    details.appendChild(title);
    details.appendChild(info);
    details.appendChild(money);

    const actions = document.createElement("div");
    actions.className = "transaction-actions";

    // Edit Button
    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.className = "edit-btn";

    editButton.addEventListener("click", function () {
      description.value = transaction.description;
      amount.value = transaction.amount;
      type.value = transaction.type;
      category.value = transaction.category || "Other";
      date.value = transaction.date || "";

      editingId = transaction.id;
      submitButton.textContent = "Update Transaction";

      form.scrollIntoView({ behavior: "smooth" });
    });

    // Delete Button
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-btn";

    deleteButton.addEventListener("click", function () {
      if (confirm("Are you sure you want to delete this transaction?")) {
        transactions = transactions.filter(function (item) {
          return item.id !== transaction.id;
        });

        if (editingId === transaction.id) {
          editingId = null;
          form.reset();
          submitButton.textContent = "Add Transaction";
        }

        saveTransactions();
        updateDisplay();
      }
    });

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);

    li.appendChild(details);
    li.appendChild(actions);

    transactionList.appendChild(li);
  });
}

// Search
searchInput.addEventListener("input", function () {
  displayTransactions();
});

// Filter
filterType.addEventListener("change", function () {
  displayTransactions();
});

// Clear All
clearAll.addEventListener("click", function () {
  if (confirm("Delete all transactions?")) {
    transactions = [];
    editingId = null;

    saveTransactions();
    form.reset();

    submitButton.textContent = "Add Transaction";
    date.value = new Date().toISOString().split("T")[0];

    updateDisplay();
  }
});

// Initial Display
updateDisplay();
