(function () {
  const SESSION_KEY = 'limcoma_admin_auth';
  const isSession  = sessionStorage.getItem(SESSION_KEY) === 'true';
  const isLocal    = localStorage.getItem(SESSION_KEY)   === 'true';

  if (!isSession && !isLocal) {
    window.location.replace('index.html');
  }

  if (isLocal && !isSession) {
    sessionStorage.setItem(SESSION_KEY, 'true');
  }
})();

function handleLogout() {
  const SESSION_KEY = 'limcoma_admin_auth';
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
  window.location.replace('index.html');
}

const now = new Date();
document.getElementById('dateDisplay').textContent = now.toLocaleDateString('en-PH', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

const data = {
  loans:    [22, 31, 28, 35, 40, 38, 47],
  deposits: [18, 24, 20, 30, 28, 35, 42]
};
const maxVal = 60;

const chartBars = document.getElementById('chartBars');
for (let i = 0; i < 7; i++) {
  const group = document.createElement('div');
  group.className = 'bar-group';

  const lH = (data.loans[i] / maxVal) * 100;
  const dH = (data.deposits[i] / maxVal) * 100;

  const b1 = document.createElement('div');
  b1.className = 'bar loans';
  b1.style.height = lH + '%';
  b1.title = `Loans: ${data.loans[i]}`;

  const b2 = document.createElement('div');
  b2.className = 'bar deposits';
  b2.style.height = dH + '%';
  b2.title = `Deposits: ${data.deposits[i]}`;

  group.appendChild(b1);
  group.appendChild(b2);
  chartBars.appendChild(group);
}