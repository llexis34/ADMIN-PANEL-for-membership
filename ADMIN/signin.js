const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'limcoma2024';

const DASHBOARD_URL = 'dashboard.html';

const SESSION_KEY = 'limcoma_admin_auth';

(function () {
  if (sessionStorage.getItem(SESSION_KEY) === 'true') {
    window.location.href = DASHBOARD_URL;
  }
})();

function togglePassword() {
  const input = document.getElementById('password');
  const icon  = document.getElementById('eyeIcon');
  const isHidden = input.type === 'password';

  input.type = isHidden ? 'text' : 'password';

  icon.innerHTML = isHidden
    ? `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
       <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
       <line x1="1" y1="1" x2="23" y2="23"/>`
    : `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
       <circle cx="12" cy="12" r="3"/>`;
}

function handleSignIn(e) {
  e.preventDefault();

  const username  = document.getElementById('username').value.trim();
  const password  = document.getElementById('password').value;
  const remember  = document.getElementById('rememberMe').checked;
  const errorMsg  = document.getElementById('errorMsg');
  const btnText   = document.getElementById('btnText');
  const btnLoader = document.getElementById('btnLoader');
  const submitBtn = document.getElementById('submitBtn');

  errorMsg.style.display = 'none';
  document.getElementById('username').classList.remove('error-input');
  document.getElementById('password').classList.remove('error-input');

  btnText.style.display   = 'none';
  btnLoader.style.display = 'flex';
  submitBtn.disabled = true;

  setTimeout(() => {
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, 'true');

      if (remember) {
        localStorage.setItem(SESSION_KEY, 'true');
      }

      submitBtn.style.background = 'linear-gradient(135deg, #25a87e, #2ecc9b)';
      btnText.textContent = '✓ Redirecting…';
      btnText.style.display = 'block';
      btnLoader.style.display = 'none';

      setTimeout(() => {
        window.location.href = DASHBOARD_URL;
      }, 600);

    } else {
      btnText.style.display   = 'block';
      btnLoader.style.display = 'none';
      submitBtn.disabled = false;

      document.getElementById('username').classList.add('error-input');
      document.getElementById('password').classList.add('error-input');
      document.getElementById('password').value = '';

      errorMsg.style.display = 'flex';
      errorMsg.style.animation = 'none';
      errorMsg.offsetHeight;
      errorMsg.style.animation = 'shake 0.4s ease';
    }
  }, 900);
}

window.addEventListener('DOMContentLoaded', () => {
  if (localStorage.getItem(SESSION_KEY) === 'true') {
    window.location.href = DASHBOARD_URL;
  }
});