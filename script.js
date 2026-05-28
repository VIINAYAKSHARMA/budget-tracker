// ─── STATE ──────────────────────────────────────────────
let transactions = [];
let currentType = 'income';
let currentFilter = 'all';
let barChart = null;
let pieChart = null;

const CAT_EMOJI = {
  Salary:'💼',
  Freelance:'💻',
  Business:'🏢',
  Investment:'📊',
  Gift:'🎁',
  'Other Income':'✨',
  Food:'🍔',
  Rent:'🏠',
  Transport:'🚗',
  Shopping:'🛍',
  Entertainment:'🎬',
  Health:'💊',
  Education:'📚',
  Utilities:'💡',
  Other:'📦'
};

const CAT_COLORS = [
  '#00d4ff','#7c3aed','#10b981','#f59e0b','#f43f5e',
  '#06b6d4','#8b5cf6','#34d399','#fbbf24','#fb7185',
  '#0ea5e9','#a78bfa','#6ee7b7','#fcd34d','#fda4af'
];

// ─── INIT ────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', async () => {

  await loadData();

  document.getElementById('date').valueAsDate = new Date();

  updateHeaderDate();

  renderAll();

  initCharts();

});

// ─── DATE ────────────────────────────────────────────────
function updateHeaderDate() {

  const now = new Date();

  document.getElementById('headerDate').textContent =
    now.toLocaleDateString('en-IN', {
      weekday:'short',
      day:'2-digit',
      month:'short',
      year:'numeric'
    });

}

// ─── DATABASE ────────────────────────────────────────────
async function loadData() {

  const response = await fetch('php/get_transactions.php');

  transactions = await response.json();

}

// ─── FORM LOGIC ──────────────────────────────────────────
function setType(type) {

  currentType = type;

  document.getElementById('btnIncome')
    .classList.toggle('active', type === 'income');

  document.getElementById('btnExpense')
    .classList.toggle('active', type === 'expense');

}

function setFilter(filter, btn) {

  currentFilter = filter;

  document.querySelectorAll('.filter-btn')
    .forEach(b => b.classList.remove('active'));

  btn.classList.add('active');

  document.getElementById('listBadge').textContent =
    filter.charAt(0).toUpperCase() + filter.slice(1);

  renderTransactions();

}

// ─── ADD TRANSACTION ─────────────────────────────────────
async function addTransaction() {

  const amount =
    parseFloat(document.getElementById('amount').value);

  const description =
    document.getElementById('description').value.trim();

  const category =
    document.getElementById('category').value;

  const date =
    document.getElementById('date').value;

  if (!amount || amount <= 0) {

    showToast('❌ Please enter valid amount.', 'error');

    return;

  }

  if (!description) {

    showToast('❌ Enter description.', 'error');

    return;

  }

  if (!category) {

    showToast('❌ Select category.', 'error');

    return;

  }

  if (!date) {

    showToast('❌ Select date.', 'error');

    return;

  }

  const txn = {

    type: currentType,

    amount: parseFloat(amount.toFixed(2)),

    category,

    description,

    date

  };

  await fetch('php/add_transaction.php', {

    method: 'POST',

    headers: {
      'Content-Type': 'application/json'
    },

    body: JSON.stringify(txn)

  });

  await loadData();

  renderAll();

  updateCharts();

  // reset form
  document.getElementById('amount').value = '';

  document.getElementById('description').value = '';

  document.getElementById('category').value = '';

  document.getElementById('date').valueAsDate = new Date();

  showToast('✅ Transaction Added!', 'success');

}

// ─── DELETE TRANSACTION ──────────────────────────────────
async function deleteTransaction(id) {

  await fetch('php/delete_transaction.php', {

    method: 'POST',

    headers: {
      'Content-Type': 'application/json'
    },

    body: JSON.stringify({ id })

  });

  await loadData();

  renderAll();

  updateCharts();

  showToast('🗑 Transaction deleted.', 'success');

}

// ─── RENDER ──────────────────────────────────────────────
function fmt(n) {

  return n.toLocaleString('en-IN', {

    minimumFractionDigits:2,

    maximumFractionDigits:2

  });

}

function renderAll() {

  renderSummary();

  renderTransactions();

  renderCategories();

}

function renderSummary() {

  const income =
    transactions
      .filter(t => t.type === 'income')
      .reduce((s,t) => s + Number(t.amount), 0);

  const expense =
    transactions
      .filter(t => t.type === 'expense')
      .reduce((s,t) => s + Number(t.amount), 0);

  const balance = income - expense;

  document.getElementById('balance').textContent =
    '₹' + fmt(Math.abs(balance));

  document.getElementById('balance').style.color =
    balance < 0 ? 'var(--red)' : 'var(--accent)';

  document.getElementById('totalIncome').textContent =
    '₹' + fmt(income);

  document.getElementById('totalExpense').textContent =
    '₹' + fmt(expense);

  document.getElementById('txnCount').textContent =
    transactions.length + ' transactions';

  document.getElementById('incomeCount').textContent =
    transactions.filter(t => t.type === 'income').length + ' entries';

  document.getElementById('expenseCount').textContent =
    transactions.filter(t => t.type === 'expense').length + ' entries';

}

// ─── TRANSACTION LIST ────────────────────────────────────
function renderTransactions() {

  const list = document.getElementById('txnList');

  let filtered = transactions;

  if (currentFilter !== 'all') {

    filtered =
      transactions.filter(t => t.type === currentFilter);

  }

  if (filtered.length === 0) {

    list.innerHTML = `
      <div class="empty-state">
        <div class="emoji">📭</div>
        <div>No transactions found.</div>
      </div>
    `;

    return;

  }

  list.innerHTML = filtered.map(t => `

    <div class="txn-item">

      <div class="txn-dot ${t.type}">
        ${CAT_EMOJI[t.category] || '💰'}
      </div>

      <div class="txn-info">

        <div class="txn-desc">
          ${escHtml(t.description)}
        </div>

        <div class="txn-meta">
          ${t.category} · ${formatDate(t.date)}
        </div>

      </div>

      <div class="txn-amount ${t.type}">
        ${t.type === 'income' ? '+' : '-'}₹${fmt(Number(t.amount))}
      </div>

      <button
        class="txn-delete"
        onclick="deleteTransaction('${t.id}')"
      >
        ✕
      </button>

    </div>

  `).join('');

}

// ─── CATEGORY RENDER ─────────────────────────────────────
function renderCategories() {

  const expenses =
    transactions.filter(t => t.type === 'expense');

  const catMap = {};

  expenses.forEach(t => {

    catMap[t.category] =
      (catMap[t.category] || 0) + Number(t.amount);

  });

  const total =
    Object.values(catMap).reduce((s,v)=>s+v,0);

  const cats =
    Object.entries(catMap)
      .sort((a,b)=>b[1]-a[1]);

  const grid = document.getElementById('catGrid');

  if (cats.length === 0) {

    grid.innerHTML = `
      <div class="empty-state"
        style="grid-column:1/-1;padding:20px">
        No expense data yet.
      </div>
    `;

    return;

  }

  grid.innerHTML = cats.map(([cat, amt], i) => {

    const pct =
      total > 0
      ? (amt / total * 100).toFixed(1)
      : 0;

    const color =
      CAT_COLORS[i % CAT_COLORS.length];

    return `

      <div class="cat-item">

        <div class="cat-top">

          <span class="cat-emoji">
            ${CAT_EMOJI[cat] || '📦'}
          </span>

          <span class="cat-name">
            ${cat}
          </span>

        </div>

        <div class="cat-amount">
          ₹${fmt(amt)}
        </div>

        <div class="cat-bar">

          <div
            class="cat-bar-fill"
            style="width:${pct}%;background:${color}"
          ></div>

        </div>

      </div>

    `;

  }).join('');

}

// ─── DATE FORMAT ─────────────────────────────────────────
function formatDate(d) {

  return new Date(d + 'T00:00:00')
    .toLocaleDateString('en-IN', {

      day:'2-digit',

      month:'short',

      year:'numeric'

    });

}

// ─── ESCAPE HTML ─────────────────────────────────────────
function escHtml(s) {

  return s
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;');

}

// ─── CHARTS ──────────────────────────────────────────────
function initCharts() {

  Chart.defaults.font.family = "'Sora', sans-serif";

  // BAR CHART
  const barCtx =
    document.getElementById('barChart').getContext('2d');

  barChart = new Chart(barCtx, {

    type: 'bar',

    data: {

      labels: [],

      datasets: [

        {
          label:'Income',
          data:[],
          backgroundColor:'rgba(16,185,129,0.7)',
          borderRadius:6
        },

        {
          label:'Expense',
          data:[],
          backgroundColor:'rgba(244,63,94,0.7)',
          borderRadius:6
        }

      ]

    },

    options: {

      responsive: true,

      maintainAspectRatio: false

    }

  });

  // PIE CHART
  const pieCtx =
    document.getElementById('pieChart').getContext('2d');

  pieChart = new Chart(pieCtx, {

    type: 'doughnut',

    data: {

      labels: [],

      datasets: [

        {
          data:[],
          backgroundColor: CAT_COLORS,
          borderWidth:0
        }

      ]

    },

    options: {

      responsive: true,

      maintainAspectRatio: false,

      cutout: '60%'

    }

  });

  updateCharts();

}

// ─── UPDATE CHARTS ───────────────────────────────────────
function updateCharts() {

  if (!barChart || !pieChart) return;

  const monthMap = {};

  transactions.forEach(t => {

    const m = t.date.slice(0,7);

    if (!monthMap[m]) {

      monthMap[m] = {
        income:0,
        expense:0
      };

    }

    monthMap[m][t.type] += Number(t.amount);

  });

  const months =
    Object.keys(monthMap)
      .sort()
      .slice(-6);

  barChart.data.labels = months.map(m => {

    const [y,mo] = m.split('-');

    return new Date(+y,+mo-1)
      .toLocaleString('en-IN', {

        month:'short',

        year:'2-digit'

      });

  });

  barChart.data.datasets[0].data =
    months.map(m => monthMap[m].income);

  barChart.data.datasets[1].data =
    months.map(m => monthMap[m].expense);

  barChart.update();

  // PIE
  const expenses =
    transactions.filter(t => t.type === 'expense');

  const catMap = {};

  expenses.forEach(t => {

    catMap[t.category] =
      (catMap[t.category] || 0) + Number(t.amount);

  });

  const cats =
    Object.entries(catMap)
      .sort((a,b)=>b[1]-a[1]);

  pieChart.data.labels =
    cats.map(([c]) => `${CAT_EMOJI[c] || ''} ${c}`);

  pieChart.data.datasets[0].data =
    cats.map(([,v]) => v);

  pieChart.update();

}

// ─── TOAST ───────────────────────────────────────────────
function showToast(msg, type='success') {

  const t = document.getElementById('toast');

  t.textContent = msg;

  t.className = `toast ${type} show`;

  setTimeout(() => {

    t.classList.remove('show');

  }, 3000);

}