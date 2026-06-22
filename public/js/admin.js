document.addEventListener('DOMContentLoaded', () => {
  // Guard the page - admin role only
  checkAccess('admin');

  // Load Admin name
  const user = getUser();
  if (user) {
    document.getElementById('admin-name').textContent = user.name;
  }

  // Load Overview statistics
  loadStats();
  loadCompanies();
  loadDrives();
  loadApplications();
  loadEnquiries();

  // Tab navigation listeners
  document.querySelectorAll('a[data-bs-toggle="tab"]').forEach(tab => {
    tab.addEventListener('shown.bs.tab', (e) => {
      const targetId = e.target.getAttribute('href');
      if (targetId === '#overview') loadStats();
      if (targetId === '#companies') loadCompanies();
      if (targetId === '#drives') loadDrives();
      if (targetId === '#applications') loadApplications();
      if (targetId === '#enquiries') loadEnquiries();
    });
  });

  // ---------------- COMPANY CRUD HANDLERS ----------------
  const companyForm = document.getElementById('company-form');
  if (companyForm) {
    companyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const companyId = document.getElementById('company-id').value;
      const name = document.getElementById('company-name').value.trim();
      const industry = document.getElementById('company-industry').value.trim();
      const website = document.getElementById('company-website').value.trim();
      const contact_email = document.getElementById('company-email').value.trim();
      const contact_phone = document.getElementById('company-phone').value.trim();
      const address = document.getElementById('company-address').value.trim();

      const body = { name, industry, website, contact_email, contact_phone, address };

      try {
        if (companyId) {
          // Update
          await apiFetch(`/companies/${companyId}`, {
            method: 'PUT',
            body: JSON.stringify(body)
          });
          showToast('Company updated successfully!', 'success');
        } else {
          // Create
          await apiFetch('/companies', {
            method: 'POST',
            body: JSON.stringify(body)
          });
          showToast('Company added successfully!', 'success');
        }

        // Close modal
        const modalEl = document.getElementById('companyModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal.hide();

        loadCompanies();
      } catch (err) {
        showToast(err.message, 'danger');
      }
    });
  }

  // Reset Company Form on modal open (for Add)
  const addCompanyBtn = document.getElementById('btn-add-company');
  if (addCompanyBtn) {
    addCompanyBtn.addEventListener('click', () => {
      document.getElementById('company-modal-title').textContent = 'Add New Company';
      companyForm.reset();
      document.getElementById('company-id').value = '';
    });
  }

  // ---------------- DRIVE CRUD HANDLERS ----------------
  const driveForm = document.getElementById('drive-form');
  if (driveForm) {
    driveForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const driveId = document.getElementById('drive-id').value;
      const company_id = document.getElementById('drive-company').value;
      const job_role = document.getElementById('drive-role').value.trim();
      const job_description = document.getElementById('drive-desc').value.trim();
      const packageVal = document.getElementById('drive-package').value.trim();
      const eligibility_criteria = document.getElementById('drive-eligibility').value.trim();
      const drive_date = document.getElementById('drive-date-input').value;
      const status = document.getElementById('drive-status').value;

      const body = { company_id, job_role, job_description, package: packageVal, eligibility_criteria, drive_date, status };

      try {
        if (driveId) {
          // Update
          await apiFetch(`/drives/${driveId}`, {
            method: 'PUT',
            body: JSON.stringify(body)
          });
          showToast('Placement drive updated successfully!', 'success');
        } else {
          // Create
          await apiFetch('/drives', {
            method: 'POST',
            body: JSON.stringify(body)
          });
          showToast('Placement drive created successfully!', 'success');
        }

        // Close modal
        const modalEl = document.getElementById('driveModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal.hide();

        loadDrives();
      } catch (err) {
        showToast(err.message, 'danger');
      }
    });
  }

  // Reset Drive Form on modal open
  const addDriveBtn = document.getElementById('btn-add-drive');
  if (addDriveBtn) {
    addDriveBtn.addEventListener('click', () => {
      document.getElementById('drive-modal-title').textContent = 'Create Placement Drive';
      driveForm.reset();
      document.getElementById('drive-id').value = '';
      populateCompanyDropdown();
    });
  }

  // ---------------- ENQUIRY RESPONSE SUBMIT ----------------
  const enquiryReplyForm = document.getElementById('enquiry-reply-form');
  if (enquiryReplyForm) {
    enquiryReplyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('reply-enquiry-id').value;
      const response = document.getElementById('reply-text').value.trim();

      try {
        await apiFetch(`/admin/enquiry/${id}/respond`, {
          method: 'POST',
          body: JSON.stringify({ response })
        });
        showToast('Reply sent successfully!', 'success');
        
        // Hide Modal
        const modalEl = document.getElementById('enquiryReplyModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal.hide();

        loadEnquiries();
      } catch (err) {
        showToast(err.message, 'danger');
      }
    });
  }
});

// ---------------- DASHBOARD OVERVIEW STATS ----------------
async function loadStats() {
  try {
    const data = await apiFetch('/admin/stats');
    const s = data.stats;

    document.getElementById('stat-students').textContent = s.totalStudents || 0;
    document.getElementById('stat-companies').textContent = s.totalCompanies || 0;
    document.getElementById('stat-drives').textContent = s.totalDrives || 0;
    document.getElementById('stat-active-drives').textContent = s.activeDrives || 0;
    document.getElementById('stat-applications').textContent = s.totalApplications || 0;
    document.getElementById('stat-enquiries').textContent = s.pendingEnquiries || 0;

    // Handle Admin Notifications based on pending enquiries
    const notificationBox = document.getElementById('admin-notifications');
    if (notificationBox) {
      if (s.pendingEnquiries > 0) {
        notificationBox.innerHTML = `
          <div class="alert alert-warning border-0 rounded-4 p-3 d-flex align-items-center justify-content-between mb-0" style="background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.2) !important;">
            <div class="d-flex align-items-center gap-3">
              <i class="bi bi-exclamation-circle-fill text-warning fs-4"></i>
              <div>
                <strong class="text-white">Action Required</strong>
                <p class="text-muted mb-0 fs-7">There are ${s.pendingEnquiries} pending student queries that need your response.</p>
              </div>
            </div>
            <a href="#enquiries" class="btn btn-sm btn-premium py-1 px-3 fs-7" onclick="document.querySelector('a[href=\\'#enquiries\\']').click()">Review Queries</a>
          </div>
        `;
      } else {
        notificationBox.innerHTML = `
          <div class="alert alert-success border-0 rounded-4 p-3 d-flex align-items-center gap-3 mb-0" style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2) !important;">
            <i class="bi bi-check-circle-fill text-success fs-4"></i>
            <div>
              <strong class="text-white">All Clear!</strong>
              <p class="text-muted mb-0 fs-7">No pending enquiries or critical alerts today.</p>
            </div>
          </div>
        `;
      }
    }

  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// ---------------- COMPANIES CRUD LOGIC ----------------
async function loadCompanies() {
  const tableBody = document.getElementById('companies-table-body');
  if (!tableBody) return;

  try {
    const data = await apiFetch('/companies');
    const companies = data.companies;

    if (companies.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center text-muted p-4">No companies registered yet. Click "Add Company" to add one.</td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = '';
    companies.forEach(company => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td><strong>${company.name}</strong></td>
        <td>${company.industry || 'N/A'}</td>
        <td>${company.website ? `<a href="${company.website}" target="_blank" class="text-primary text-decoration-none">${company.website}</a>` : 'N/A'}</td>
        <td>${company.contact_email || 'N/A'}</td>
        <td>${company.contact_phone || 'N/A'}</td>
        <td>
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-premium-outline py-1 px-2 fs-7" onclick="editCompany(${company.id})"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger py-1 px-2 fs-7" onclick="deleteCompany(${company.id})"><i class="bi bi-trash"></i></button>
          </div>
        </td>
      `;
      tableBody.appendChild(row);
    });
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function editCompany(id) {
  try {
    const data = await apiFetch(`/companies/${id}`);
    const company = data.company;

    document.getElementById('company-modal-title').textContent = 'Edit Company Details';
    document.getElementById('company-id').value = company.id;
    document.getElementById('company-name').value = company.name;
    document.getElementById('company-industry').value = company.industry || '';
    document.getElementById('company-website').value = company.website || '';
    document.getElementById('company-email').value = company.contact_email || '';
    document.getElementById('company-phone').value = company.contact_phone || '';
    document.getElementById('company-address').value = company.address || '';

    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('companyModal'));
    modal.show();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function deleteCompany(id) {
  if (!confirm('Are you sure? Deleting this company will also delete all associated placement drives and student applications.')) {
    return;
  }

  try {
    await apiFetch(`/companies/${id}`, { method: 'DELETE' });
    showToast('Company deleted successfully!', 'success');
    loadCompanies();
    loadStats(); // refresh overview stats
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// ---------------- PLACEMENT DRIVES CRUD LOGIC ----------------
async function loadDrives() {
  const tableBody = document.getElementById('drives-table-body');
  if (!tableBody) return;

  try {
    const data = await apiFetch('/drives');
    const drives = data.drives;

    if (drives.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center text-muted p-4">No placement drives created yet. Click "Create Drive" to add one.</td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = '';
    drives.forEach(drive => {
      const statusBadge = drive.status === 'active' 
        ? `<span class="badge-custom badge-active">Active</span>`
        : drive.status === 'completed'
        ? `<span class="badge-custom badge-completed">Completed</span>`
        : `<span class="badge-custom badge-upcoming">Upcoming</span>`;

      const row = document.createElement('tr');
      row.innerHTML = `
        <td><strong>${drive.company_name}</strong></td>
        <td>${drive.job_role}</td>
        <td>${drive.package || 'N/A'}</td>
        <td>${drive.eligibility_criteria || 'All Eligible'}</td>
        <td>${drive.drive_date}</td>
        <td>${statusBadge}</td>
        <td>
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-premium-outline py-1 px-2 fs-7" onclick="editDrive(${drive.id})"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger py-1 px-2 fs-7" onclick="deleteDrive(${drive.id})"><i class="bi bi-trash"></i></button>
          </div>
        </td>
      `;
      tableBody.appendChild(row);
    });
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// Fill companies dropdown inside the Drive form modal
async function populateCompanyDropdown(selectedCompanyId = null) {
  const select = document.getElementById('drive-company');
  if (!select) return;

  try {
    const data = await apiFetch('/companies');
    const companies = data.companies;

    select.innerHTML = '<option value="">-- Select Company --</option>';
    companies.forEach(company => {
      const opt = document.createElement('option');
      opt.value = company.id;
      opt.textContent = company.name;
      if (selectedCompanyId && company.id === selectedCompanyId) {
        opt.selected = true;
      }
      select.appendChild(opt);
    });
  } catch (err) {
    showToast('Failed to load companies for dropdown', 'danger');
  }
}

async function editDrive(id) {
  try {
    const data = await apiFetch(`/drives/${id}`);
    const drive = data.drive;

    document.getElementById('drive-modal-title').textContent = 'Edit Drive Details';
    document.getElementById('drive-id').value = drive.id;
    document.getElementById('drive-role').value = drive.job_role;
    document.getElementById('drive-desc').value = drive.job_description || '';
    document.getElementById('drive-package').value = drive.package || '';
    document.getElementById('drive-eligibility').value = drive.eligibility_criteria || '';
    document.getElementById('drive-date-input').value = drive.drive_date;
    document.getElementById('drive-status').value = drive.status;

    await populateCompanyDropdown(drive.company_id);

    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('driveModal'));
    modal.show();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

async function deleteDrive(id) {
  if (!confirm('Are you sure you want to delete this placement drive?')) {
    return;
  }

  try {
    await apiFetch(`/drives/${id}`, { method: 'DELETE' });
    showToast('Placement drive deleted successfully!', 'success');
    loadDrives();
    loadStats(); // refresh overview stats
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// ---------------- APPLICATIONS & SELECTION STATUS ----------------
async function loadApplications() {
  const tableBody = document.getElementById('applications-table-body');
  if (!tableBody) return;

  try {
    const data = await apiFetch('/admin/applications');
    const apps = data.applications;

    if (apps.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center text-muted p-4">No student applications submitted yet.</td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = '';
    apps.forEach(app => {
      const resumeLink = app.student_resume 
        ? `<a href="${app.student_resume}" target="_blank" class="text-primary text-decoration-none"><i class="bi bi-file-earmark-pdf"></i> Resume</a>`
        : '<span class="text-muted">No Resume</span>';

      const row = document.createElement('tr');
      row.innerHTML = `
        <td><strong>${app.student_name}</strong><br><small class="text-muted">${app.student_department || 'N/A'}</small></td>
        <td>CGPA: ${app.student_cgpa !== null ? app.student_cgpa.toFixed(2) : 'N/A'}<br>${resumeLink}</td>
        <td><strong>${app.company_name}</strong></td>
        <td>${app.job_role}</td>
        <td>${new Date(app.applied_at).toLocaleDateString()}</td>
        <td>
          <select class="form-select form-select-sm border-0 bg-opacity-10 text-white" style="width: 140px; background-color: rgba(255,255,255,0.05);" onchange="updateAppStatus(${app.id}, this.value)">
            <option value="applied" ${app.status === 'applied' ? 'selected' : ''}>Applied</option>
            <option value="shortlisted" ${app.status === 'shortlisted' ? 'selected' : ''}>Shortlisted</option>
            <option value="selected" ${app.status === 'selected' ? 'selected' : ''}>Selected</option>
            <option value="rejected" ${app.status === 'rejected' ? 'selected' : ''}>Rejected</option>
          </select>
        </td>
      `;
      tableBody.appendChild(row);
    });
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// Admin updates drive application status of student
async function updateAppStatus(id, newStatus) {
  try {
    await apiFetch(`/admin/application/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status: newStatus })
    });
    showToast('Application status updated successfully!', 'success');
    loadStats(); // refresh stats in case counts change
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// ---------------- STUDENT QUERY ENQUIRIES ----------------
async function loadEnquiries() {
  const tableBody = document.getElementById('enquiries-table-body');
  if (!tableBody) return;

  try {
    const data = await apiFetch('/admin/enquiries');
    const enquiries = data.enquiries;

    if (enquiries.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center text-muted p-4">No student enquiries found.</td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = '';
    enquiries.forEach(enq => {
      const statusBadge = enq.status === 'pending'
        ? `<span class="badge-custom badge-pending">Pending</span>`
        : `<span class="badge-custom badge-resolved">Resolved</span>`;

      const replyBtn = enq.status === 'pending'
        ? `<button class="btn btn-sm btn-premium py-1 px-3 fs-7" onclick="openReplyModal(${enq.id}, '${enq.student_name}', '${enq.subject}', '${enq.message}')">Reply</button>`
        : `<button class="btn btn-sm btn-premium-outline py-1 px-3 fs-7 disabled" disabled>Replied</button>`;

      const row = document.createElement('tr');
      row.innerHTML = `
        <td><strong>${enq.student_name}</strong><br><small class="text-muted">${enq.student_email}</small></td>
        <td>${enq.subject}</td>
        <td><p class="mb-0 text-white-50 text-wrap" style="max-width: 250px;">${enq.message}</p></td>
        <td>${enq.response ? `<span class="text-success text-wrap d-block" style="max-width: 200px;">${enq.response}</span>` : '<span class="text-muted">No reply yet</span>'}</td>
        <td>${statusBadge}</td>
        <td>${replyBtn}</td>
      `;
      tableBody.appendChild(row);
    });
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

function openReplyModal(id, studentName, subject, message) {
  document.getElementById('reply-enquiry-id').value = id;
  document.getElementById('reply-student-name').textContent = studentName;
  document.getElementById('reply-subject').textContent = subject;
  document.getElementById('reply-message-text').textContent = message;
  document.getElementById('reply-text').value = '';

  const modal = new bootstrap.Modal(document.getElementById('enquiryReplyModal'));
  modal.show();
}
