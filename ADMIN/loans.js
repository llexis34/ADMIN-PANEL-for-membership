// ════════════════════ SAMPLE DATA ════════════════════ 
const loanApplications = [];

// ════════════════════ STATE ════════════════════ 
let currentLoan = null;
let filteredLoans = [...loanApplications];
let currentPage = 1;
const itemsPerPage = 10;

// ════════════════════ INITIALIZATION ════════════════════ 
document.addEventListener('DOMContentLoaded', () => {
  updateDate();
  renderLoans();
  updateStats();
  
  // Event Listeners
  document.getElementById('searchInput').addEventListener('input', filterLoans);
  document.getElementById('filterType').addEventListener('change', filterLoans);
  document.getElementById('filterStatus').addEventListener('change', filterLoans);
});

// ════════════════════ DATE ════════════════════ 
function updateDate() {
  const today = new Date();
  const options = { month: 'short', day: 'numeric', year: 'numeric' };
  document.getElementById('dateDisplay').textContent = today.toLocaleDateString('en-US', options);
}

// ════════════════════ STATS ════════════════════ 
function updateStats() {
  const total = loanApplications.length;
  const pending = loanApplications.filter(l => l.status === 'pending').length;
  const approved = loanApplications.filter(l => l.status === 'approved' || l.status === 'active').length;
  const denied = loanApplications.filter(l => l.status === 'denied').length;
  
  document.getElementById('statTotal').textContent = total;
  document.getElementById('statPending').textContent = pending;
  document.getElementById('statApproved').textContent = approved;
  document.getElementById('statDenied').textContent = denied;
}

// ════════════════════ FILTER & SEARCH ════════════════════ 
function filterLoans() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const typeFilter = document.getElementById('filterType').value;
  const statusFilter = document.getElementById('filterStatus').value;
  
  filteredLoans = loanApplications.filter(loan => {
    const matchesSearch = loan.id.toLowerCase().includes(searchTerm) ||
                         loan.memberName.toLowerCase().includes(searchTerm) ||
                         loan.memberId.toLowerCase().includes(searchTerm);
    const matchesType = !typeFilter || loan.loanType === typeFilter;
    const matchesStatus = !statusFilter || loan.status === statusFilter;
    
    return matchesSearch && matchesType && matchesStatus;
  });
  
  currentPage = 1;
  renderLoans();
}

// ════════════════════ RENDER LOANS ════════════════════ 
function renderLoans() {
  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const paginatedLoans = filteredLoans.slice(start, end);
  
  const tbody = document.getElementById('loanTableBody');
  const emptyState = document.getElementById('emptyState');
  
  if (filteredLoans.length === 0) {
    tbody.innerHTML = '';
    emptyState.style.display = 'block';
    document.querySelector('.pagination').style.display = 'none';
    return;
  }
  
  emptyState.style.display = 'none';
  document.querySelector('.pagination').style.display = 'flex';
  
  tbody.innerHTML = paginatedLoans.map(loan => `
    <tr onclick="viewLoanDetails('${loan.id}')">
      <td><span class="loan-id">${loan.id}</span></td>
      <td>
        <div class="member-cell">
          <div class="loan-avatar">${loan.memberName.charAt(0)}${loan.memberName.split(' ')[1]?.charAt(0) || ''}</div>
          <div>
            <div class="member-name">${loan.memberName}</div>
            <div class="member-id">${loan.memberId}</div>
          </div>
        </div>
      </td>
      <td><span class="badge badge-${loan.loanType.toLowerCase()}">${loan.loanType}</span></td>
      <td><strong>₱ ${formatCurrency(loan.amount)}</strong></td>
      <td><span class="badge badge-${loan.status}">${capitalizeStatus(loan.status)}</span></td>
      <td>${formatDate(loan.appliedDate)}</td>
      <td>
        <div class="actions-cell">
          <button class="icon-btn" onclick="event.stopPropagation(); viewLoanDetails('${loan.id}')" title="View">View</button>
          <button class="icon-btn" onclick="event.stopPropagation(); openStatusModal('${loan.id}')" title="Change Status">Edit</button>
        </div>
      </td>
    </tr>
  `).join('');
  
  renderPagination();
  updateTableCount();
}

// ════════════════════ PAGINATION ════════════════════ 
function renderPagination() {
  const totalPages = Math.ceil(filteredLoans.length / itemsPerPage);
  const info = document.getElementById('paginationInfo');
  const controls = document.getElementById('paginationControls');
  
  const start = (currentPage - 1) * itemsPerPage + 1;
  const end = Math.min(currentPage * itemsPerPage, filteredLoans.length);
  
  info.textContent = `${start}–${end} of ${filteredLoans.length} loans`;
  
  let html = '';
  for (let i = Math.max(1, currentPage - 1); i <= Math.min(totalPages, currentPage + 1); i++) {
    html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
  }
  
  controls.innerHTML = html;
}

function goToPage(page) {
  currentPage = page;
  renderLoans();
}

function updateTableCount() {
  const totalCount = filteredLoans.length;
  document.getElementById('tableCount').textContent = `${totalCount} application${totalCount !== 1 ? 's' : ''}`;
}

// ════════════════════ LOAN DETAILS MODAL ════════════════════ 
function viewLoanDetails(loanId) {
  currentLoan = loanApplications.find(l => l.id === loanId);
  if (!currentLoan) return;
  
  const body = document.getElementById('detailsBody');
  const remaining = Math.max(0, currentLoan.requestedTerm - (currentLoan.payments?.length || 0));
  
  let detailsHTML = `
    <div class="loan-header">
      <div class="loan-badge-icon">💰</div>
      <div class="loan-meta">
        <div class="loan-amount">₱ ${formatCurrency(currentLoan.amount)}</div>
        <div class="loan-purpose">${currentLoan.purpose}</div>
      </div>
    </div>
    
    <div class="info-grid">
      <div class="info-item">
        <label>Loan ID</label>
        <div class="val">${currentLoan.id}</div>
      </div>
      <div class="info-item">
        <label>Member Name</label>
        <div class="val">${currentLoan.memberName}</div>
      </div>
      <div class="info-item">
        <label>Loan Type</label>
        <div class="val">${currentLoan.loanType}</div>
      </div>
      <div class="info-item">
        <label>Status</label>
        <div class="val"><span class="badge badge-${currentLoan.status}">${capitalizeStatus(currentLoan.status)}</span></div>
      </div>
      <div class="info-item">
        <label>Applied Date</label>
        <div class="val">${formatDate(currentLoan.appliedDate)}</div>
      </div>
      <div class="info-item">
        <label>Interest Rate</label>
        <div class="val">${currentLoan.interestRate}% per annum</div>
      </div>
      <div class="info-item">
        <label>Requested Term</label>
        <div class="val">${currentLoan.requestedTerm} months</div>
      </div>
      <div class="info-item">
        <label>Monthly Payment</label>
        <div class="val">₱ ${formatCurrency(currentLoan.amount / currentLoan.requestedTerm)}</div>
      </div>
    </div>
  `;
  
  if (currentLoan.denialReason) {
    detailsHTML += `
      <div class="section-title">Denial Reason</div>
      <p style="color: var(--danger); margin-bottom: 20px;">${currentLoan.denialReason}</p>
    `;
  }
  
  if (currentLoan.documents && currentLoan.documents.length > 0) {
    detailsHTML += `
      <div class="section-title">Supporting Documents</div>
      <div class="documents-list">
        ${currentLoan.documents.map(doc => `
          <div class="doc-item">
            <div class="doc-icon">📄</div>
            <div class="doc-info">
              <div class="doc-name">${doc}</div>
              <div class="doc-status">Uploaded</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }
  
  if ((currentLoan.status === 'approved' || currentLoan.status === 'active') && currentLoan.repaymentSchedule) {
    detailsHTML += `
      <div class="section-title" onclick="openRepaymentModal()">💳 Repayment Schedule <small style="font-size:10px;cursor:pointer;">(Click to manage)</small></div>
      <div class="repayment-summary">
        <div class="repay-row">
          <div class="repay-label">Total Scheduled:</div>
          <div class="repay-val">₱ ${formatCurrency(currentLoan.amount)}</div>
        </div>
        <div class="repay-row">
          <div class="repay-label">Payments Made:</div>
          <div class="repay-val">₱ ${formatCurrency((currentLoan.payments || []).reduce((sum, p) => sum + p.amount, 0))}</div>
        </div>
        <div class="repay-row">
          <div class="repay-label">Remaining:</div>
          <div class="repay-val">₱ ${formatCurrency(currentLoan.amount - (currentLoan.payments || []).reduce((sum, p) => sum + p.amount, 0))}</div>
        </div>
      </div>
      ${currentLoan.payments && currentLoan.payments.length > 0 ? `
        <div class="payment-history">
          <strong style="font-size:12px;">Recent Payments:</strong>
          ${currentLoan.payments.slice(-3).map(payment => `
            <div class="payment-item">
              <div class="payment-date">${formatDate(payment.date)}</div>
              <div class="payment-amount">+₱ ${formatCurrency(payment.amount)}</div>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;
  }
  
  body.innerHTML = detailsHTML;
  openModal('detailsOverlay');
}

// ════════════════════ MODALS ════════════════════ 
function openModal(overlayId) {
  document.getElementById(overlayId).classList.add('open');
}

function closeModal(overlayId) {
  document.getElementById(overlayId).classList.remove('open');
}

function openStatusModal() {
  if (!currentLoan) return;
  openModal('statusOverlay');
}

function openRepaymentModal() {
  if (!currentLoan) return;
  
  const content = document.getElementById('repaymentContent');
  const scheduleHTML = currentLoan.repaymentSchedule.map(schedule => `
    <div class="payment-item">
      <div class="payment-date">${formatDate(schedule.date)}</div>
      <div class="payment-amount">₱ ${formatCurrency(schedule.amount)}</div>
    </div>
  `).join('');
  
  content.innerHTML = `
    <div class="section-title">Scheduled Payments</div>
    <div class="payment-history">
      ${scheduleHTML || '<p style="color: var(--muted);">No scheduled payments yet.</p>'}
    </div>
  `;
  
  document.getElementById('paymentDate').valueAsDate = new Date();
  openModal('repaymentOverlay');
}

function openAddLoan() {
  showToast('New loan application form would open here', 'success');
}

function openExport() {
  openModal('exportOverlay');
}

// ════════════════════ STATUS UPDATE ════════════════════ 
function updateLoanStatus() {
  const newStatus = document.getElementById('newStatus').value;
  const notes = document.getElementById('statusNotes').value;
  
  if (!newStatus) {
    showToast('Please select a status', 'error');
    return;
  }
  
  if (currentLoan) {
    currentLoan.status = newStatus;
    if (notes) currentLoan.statusNotes = notes;
    
    renderLoans();
    updateStats();
    closeModal('statusOverlay');
    closeModal('detailsOverlay');
    showToast(`Loan status updated to ${capitalizeStatus(newStatus)}`, 'success');
  }
}

// ════════════════════ PAYMENT RECORDING ════════════════════ 
function recordPayment() {
  const date = document.getElementById('paymentDate').value;
  const amount = parseFloat(document.getElementById('paymentAmount').value);
  const method = document.getElementById('paymentMethod').value;
  const notes = document.getElementById('paymentNotes').value;
  
  if (!date || !amount || amount <= 0) {
    showToast('Please fill in all required fields', 'error');
    return;
  }
  
  if (currentLoan) {
    if (!currentLoan.payments) currentLoan.payments = [];
    
    currentLoan.payments.push({
      date,
      amount,
      method,
      notes,
      status: 'paid'
    });
    
    renderLoans();
    closeModal('repaymentOverlay');
    showToast('Payment recorded successfully', 'success');
  }
}

// ════════════════════ EXPORT ════════════════════ 
function exportCSV() {
  let csv = 'Loan ID,Member Name,Member ID,Loan Type,Amount,Status,Applied Date,Interest Rate\n';
  
  filteredLoans.forEach(loan => {
    csv += `"${loan.id}","${loan.memberName}","${loan.memberId}","${loan.loanType}",${loan.amount},"${loan.status}","${loan.appliedDate}",${loan.interestRate}\n`;
  });
  
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'loans_export.csv';
  a.click();
  window.URL.revokeObjectURL(url);
  
  closeModal('exportOverlay');
  showToast('Loans exported as CSV', 'success');
}

function exportPDF() {
  showToast('PDF export functionality would be implemented here', 'success');
  closeModal('exportOverlay');
}

// ════════════════════ UTILITIES ════════════════════ 
function formatCurrency(value) {
  return new Intl.NumberFormat('en-PH').format(value);
}

function formatDate(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function capitalizeStatus(status) {
  const map = {
    'pending': 'Pending Review',
    'approved': 'Approved',
    'denied': 'Denied',
    'active': 'Active (Repaying)',
    'completed': 'Completed'
  };
  return map[status] || status.charAt(0).toUpperCase() + status.slice(1);
}

// ════════════════════ TOAST NOTIFICATIONS ════════════════════ 
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<div>${message}</div>`;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// ════════════════════ CLOSE MODALS ON OVERLAY CLICK ════════════════════ 
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('overlay')) {
    e.target.classList.remove('open');
  }
});
