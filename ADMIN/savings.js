// ════════════════════ SAMPLE DATA ════════════════════
const members = [];

const transactions = [];

// state
let monthlyData = {};
let yearlyData = {};

// initialization
window.addEventListener('DOMContentLoaded', () => {
  renderSummary();
  renderTransactions();
  prepareChartData();
  renderCharts();
});

function renderSummary() {
  const totalSavings = members.reduce((sum, m) => sum + m.totalSavings, 0);
  const compulsory = members.reduce((sum, m) => sum + m.compulsory, 0);
  const capital = members.reduce((sum, m) => sum + m.capital, 0);

  document.getElementById('totalSavings').textContent = `₱ ${formatCurrency(totalSavings)}`;
  document.getElementById('compulsorySavings').textContent = `₱ ${formatCurrency(compulsory)}`;
  document.getElementById('sharedCapital').textContent = `₱ ${formatCurrency(capital)}`;
}

function renderTransactions() {
  const tbody = document.getElementById('transactionTable');
  tbody.innerHTML = transactions.map(t => `
    <tr>
      <td>${formatDate(t.date)}</td>
      <td>${t.memberName}</td>
      <td>${t.type}</td>
      <td>₱ ${formatCurrency(t.amount)}</td>
    </tr>
  `).join('');
}

function prepareChartData() {
  // group by month and year
  monthlyData = {};
  yearlyData = {};
  transactions.forEach(t => {
    const d = new Date(t.date + 'T00:00:00');
    const monthKey = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    const yearKey = `${d.getFullYear()}`;
    monthlyData[monthKey] = (monthlyData[monthKey]||0) + (t.type === 'Deposit' ? t.amount : -t.amount);
    yearlyData[yearKey] = (yearKey in yearlyData ? yearlyData[yearKey] : 0) + (t.type === 'Deposit' ? t.amount : -t.amount);
  });
}

function renderCharts() {
  const ctxMonth = document.getElementById('monthlyChart').getContext('2d');
  const ctxYear = document.getElementById('yearlyChart').getContext('2d');

  const monthLabels = Object.keys(monthlyData).sort();
  const monthValues = monthLabels.map(k => monthlyData[k]);

  const yearLabels = Object.keys(yearlyData).sort();
  const yearValues = yearLabels.map(k => yearlyData[k]);

  new Chart(ctxMonth, {
    type: 'bar',
    data: {
      labels: monthLabels,
      datasets: [{ label: 'Net Savings', backgroundColor: 'rgba(46,204,155,0.6)', data: monthValues }]
    },
    options: { responsive: true, scales: { y: { beginAtZero: true } } }
  });

  new Chart(ctxYear, {
    type: 'bar',
    data: {
      labels: yearLabels,
      datasets: [{ label: 'Net Savings', backgroundColor: 'rgba(61,47,143,0.6)', data: yearValues }]
    },
    options: { responsive: true, scales: { y: { beginAtZero: true } } }
  });
}

function formatCurrency(val) {
  return new Intl.NumberFormat('en-PH').format(val);
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
