document.addEventListener('DOMContentLoaded', () => {
  // Guard the page - student role only
  checkAccess('student');

  // Initialize UI variables
  const studentNameEl = document.getElementById('student-name');
  const studentEmailEl = document.getElementById('student-email');
  
  const user = getUser();
  if (user) {
    studentNameEl.textContent = user.name;
    studentEmailEl.textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1) + ' Portal';
  }

  // Load initial content
  loadProfile();
  loadDrives();
  loadApplications();
  loadEnquiries();

  // Tab navigation listeners (to refresh content when tab is clicked)
  document.querySelectorAll('a[data-bs-toggle="tab"]').forEach(tab => {
    tab.addEventListener('shown.bs.tab', (e) => {
      const targetId = e.target.getAttribute('href');
      if (targetId === '#drives') loadDrives();
      if (targetId === '#applications') loadApplications();
      if (targetId === '#enquiries') loadEnquiries();
      if (targetId === '#profile') loadProfile();
    });
  });

  // Profile Form Handler
  const profileForm = document.getElementById('profile-form');
  if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const phone = document.getElementById('profile-phone').value.trim();
      const department = document.getElementById('profile-dept').value;
      const cgpa = document.getElementById('profile-cgpa').value;
      const resume_url = document.getElementById('profile-resume').value.trim();

      try {
        await apiFetch('/auth/profile', {
          method: 'PUT',
          body: JSON.stringify({ phone, department, cgpa, resume_url })
        });
        showToast('Profile updated successfully!', 'success');
        loadProfile(); // refresh profile view
      } catch (err) {
        showToast(err.message, 'danger');
      }
    });
  }

  // Resume File Upload Handler
  const uploadBtn = document.getElementById('btn-upload-resume-file');
  if (uploadBtn) {
    uploadBtn.addEventListener('click', async () => {
      const fileInput = document.getElementById('profile-resume-file');
      const file = fileInput.files[0];

      if (!file) {
        showToast('Please select a PDF file to upload', 'danger');
        return;
      }

      const formData = new FormData();
      formData.append('resume', file);

      try {
        const token = getToken();
        const headers = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch('/api/student/upload-resume', {
          method: 'POST',
          headers,
          body: formData
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Upload failed');
        }

        showToast('Resume PDF uploaded successfully!', 'success');
        fileInput.value = ''; // clear input
        loadProfile(); // refresh profile details
      } catch (err) {
        showToast(err.message, 'danger');
      }
    });
  }

  // Enquiry Form Handler
  const enquiryForm = document.getElementById('enquiry-form');
  if (enquiryForm) {
    enquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const subject = document.getElementById('enquiry-subject').value.trim();
      const message = document.getElementById('enquiry-message').value.trim();

      try {
        await apiFetch('/student/enquiry', {
          method: 'POST',
          body: JSON.stringify({ subject, message })
        });
        showToast('Enquiry submitted successfully!', 'success');
        enquiryForm.reset();
        loadEnquiries(); // Refresh listing
      } catch (err) {
        showToast(err.message, 'danger');
      }
    });
  }
});

// Cache for current student profile data
let currentStudentCgpa = null;

// Load student profile details
async function loadProfile() {
  try {
    const data = await apiFetch('/auth/profile');
    const u = data.user;
    
    currentStudentCgpa = u.cgpa;

    // Fill profile form fields
    document.getElementById('profile-phone').value = u.phone || '';
    document.getElementById('profile-dept').value = u.department || '';
    document.getElementById('profile-cgpa').value = u.cgpa !== null ? u.cgpa : '';
    document.getElementById('profile-resume').value = u.resume_url || '';

    // Render info widget on Dashboard Overview tab
    const widget = document.getElementById('dashboard-profile-widget');
    if (widget) {
      widget.innerHTML = `
        <div class="d-flex align-items-center gap-3 mb-4">
          <div class="rounded-circle bg-primary d-flex align-items-center justify-content-center text-white" style="width: 60px; height: 60px; font-size: 1.5rem; font-weight: 700;">
            ${u.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h4 class="mb-0 text-white">${u.name}</h4>
            <span class="text-muted">${u.email}</span>
          </div>
        </div>
        <div class="row g-3">
          <div class="col-6">
            <div class="p-3 rounded bg-white-5" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color);">
              <small class="text-muted d-block">Department</small>
              <strong class="text-white">${u.department || 'Not Updated'}</strong>
            </div>
          </div>
          <div class="col-6">
            <div class="p-3 rounded bg-white-5" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color);">
              <small class="text-muted d-block">CGPA</small>
              <strong class="text-white">${u.cgpa !== null ? u.cgpa.toFixed(2) : 'Not Updated'}</strong>
            </div>
          </div>
          <div class="col-12">
            <div class="p-3 rounded bg-white-5" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color);">
              <small class="text-muted d-block">Contact Phone</small>
              <strong class="text-white">${u.phone || 'Not Updated'}</strong>
            </div>
          </div>
          <div class="col-12">
            <div class="p-3 rounded bg-white-5" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color);">
              <small class="text-muted d-block">Resume Link</small>
              ${u.resume_url ? `<a href="${u.resume_url}" target="_blank" class="text-primary text-decoration-none text-truncate d-inline-block style="max-width: 100%;"><i class="bi bi-file-earmark-pdf"></i> View Resume</a>` : '<span class="text-warning">Please add your resume link</span>'}
            </div>
          </div>
        </div>
      `;
    }
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// Load available placement drives
async function loadDrives() {
  const drivesContainer = document.getElementById('drives-list');
  if (!drivesContainer) return;

  try {
    const drivesData = await apiFetch('/drives');
    const appsData = await apiFetch('/student/applications');
    
    const drives = drivesData.drives;
    const applications = appsData.applications;
    
    // Map applied drive IDs
    const appliedDriveIds = new Set(applications.map(app => app.drive_id));

    if (drives.length === 0) {
      drivesContainer.innerHTML = `
        <div class="col-12 text-center p-5 glass-panel">
          <i class="bi bi-building fs-1 text-muted d-block mb-3"></i>
          <span class="text-muted">No placement drives found at the moment.</span>
        </div>
      `;
      return;
    }

    drivesContainer.innerHTML = '';
    drives.forEach(drive => {
      const isApplied = appliedDriveIds.has(drive.id);
      
      // Determine eligibility
      let isEligible = true;
      let minCgpa = null;
      
      if (drive.eligibility_criteria) {
        const regex = /([0-9]+(\.[0-9]+)?)/;
        const match = drive.eligibility_criteria.match(regex);
        if (match) {
          minCgpa = parseFloat(match[1]);
          if (currentStudentCgpa !== null && currentStudentCgpa < minCgpa) {
            isEligible = false;
          }
        }
      }

      const statusBadge = drive.status === 'active' 
        ? `<span class="badge-custom badge-active">Active</span>`
        : drive.status === 'completed'
        ? `<span class="badge-custom badge-completed">Completed</span>`
        : `<span class="badge-custom badge-upcoming">Upcoming</span>`;

      const card = document.createElement('div');
      card.className = 'col-md-6 col-lg-4';
      card.innerHTML = `
        <div class="glass-panel p-4 h-100 d-flex flex-column transition-transform">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <div>
              <h5 class="text-white mb-1">${drive.job_role}</h5>
              <span class="text-muted fs-6">${drive.company_name}</span>
            </div>
            ${statusBadge}
          </div>
          
          <div class="mb-3">
            <span class="text-muted d-block fs-7">Package Details</span>
            <strong class="text-success">${drive.package || 'LPA Details N/A'}</strong>
          </div>
          
          <div class="mb-3 flex-grow-1">
            <span class="text-muted d-block fs-7">Job Description</span>
            <p class="text-white-50 fs-6 text-truncate-3" style="display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; margin: 0;">
              ${drive.job_description || 'No description provided.'}
            </p>
          </div>

          <div class="p-3 rounded bg-white-5 mb-4" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border-color);">
            <div class="d-flex justify-content-between mb-1">
              <span class="text-muted fs-7">Eligibility</span>
              <span class="fs-7 ${isEligible ? 'text-success' : 'text-danger'} font-weight-bold">
                ${minCgpa ? `Min CGPA: ${minCgpa}` : 'All Eligible'}
              </span>
            </div>
            <div class="d-flex justify-content-between">
              <span class="text-muted fs-7">Drive Date</span>
              <span class="text-white fs-7">${drive.drive_date}</span>
            </div>
          </div>

          ${
            isApplied 
              ? `<button class="btn btn-premium-outline w-100 disabled" disabled><i class="bi bi-check2-circle text-success"></i> Already Applied</button>`
              : drive.status === 'active'
                ? isEligible
                  ? `<button class="btn btn-premium w-100" onclick="applyDrive(${drive.id})">Apply Now</button>`
                  : `<button class="btn btn-premium-outline w-100 disabled" disabled><i class="bi bi-x-circle text-danger"></i> Not Eligible (Low CGPA)</button>`
                : `<button class="btn btn-premium-outline w-100 disabled" disabled>Drive Closed / Upcoming</button>`
          }
        </div>
      `;
      drivesContainer.appendChild(card);
    });
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// Student applies for drive function
async function applyDrive(driveId) {
  try {
    await apiFetch('/student/apply', {
      method: 'POST',
      body: JSON.stringify({ drive_id: driveId })
    });
    showToast('Applied successfully!', 'success');
    loadDrives();
    loadApplications();
  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// Load applications submitted by the student
async function loadApplications() {
  const tableBody = document.getElementById('applications-table-body');
  if (!tableBody) return;

  try {
    const data = await apiFetch('/student/applications');
    const apps = data.applications;

    if (apps.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center text-muted p-4">
            <i class="bi bi-archive fs-2 d-block mb-2"></i>
            You haven't applied for any placement drives yet.
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = '';
    apps.forEach(app => {
      let statusBadge = '';
      if (app.status === 'applied') statusBadge = `<span class="badge-custom badge-applied">Applied</span>`;
      if (app.status === 'shortlisted') statusBadge = `<span class="badge-custom badge-shortlisted">Shortlisted</span>`;
      if (app.status === 'rejected') statusBadge = `<span class="badge-custom badge-rejected">Rejected</span>`;
      if (app.status === 'selected') statusBadge = `<span class="badge-custom badge-selected">Selected 🎉</span>`;

      const row = document.createElement('tr');
      row.innerHTML = `
        <td><strong>${app.company_name}</strong></td>
        <td>${app.job_role}</td>
        <td>${app.package || 'N/A'}</td>
        <td>${app.drive_date}</td>
        <td>${statusBadge}</td>
      `;
      tableBody.appendChild(row);
    });

    // Populate Notifications for Student based on statuses
    renderStudentNotifications(apps);

  } catch (err) {
    showToast(err.message, 'danger');
  }
}

// Render student notifications (Notification System)
function renderStudentNotifications(applications) {
  const container = document.getElementById('notifications-list');
  if (!container) return;

  const notifications = [];
  
  applications.forEach(app => {
    if (app.status === 'shortlisted') {
      notifications.push({
        text: `Congratulations! You have been <strong>shortlisted</strong> by <strong>${app.company_name}</strong> for the <strong>${app.job_role}</strong> drive. Check details on the drive page.`,
        type: 'warning',
        date: app.applied_at
      });
    } else if (app.status === 'selected') {
      notifications.push({
        text: `Awesome news! You are <strong>selected</strong> by <strong>${app.company_name}</strong> for the <strong>${app.job_role}</strong> role! 🎓🎉`,
        type: 'success',
        date: app.applied_at
      });
    } else if (app.status === 'rejected') {
      notifications.push({
        text: `Update: Your application for <strong>${app.company_name}</strong> (${app.job_role}) was not selected. Keep trying!`,
        type: 'danger',
        date: app.applied_at
      });
    }
  });

  if (notifications.length === 0) {
    container.innerHTML = `<span class="text-muted fs-7 p-3 d-block text-center">No new notifications.</span>`;
    document.getElementById('notification-badge').style.display = 'none';
    return;
  }

  // Set notification badge count
  const badge = document.getElementById('notification-badge');
  badge.textContent = notifications.length;
  badge.style.display = 'inline-block';

  container.innerHTML = '';
  notifications.forEach(n => {
    const item = document.createElement('div');
    item.className = 'p-3 border-bottom border-light border-opacity-10 d-flex flex-column';
    item.innerHTML = `
      <span class="text-white-50 fs-6">${n.text}</span>
      <small class="text-muted mt-1 align-self-end">${new Date(n.date).toLocaleDateString()}</small>
    `;
    container.appendChild(item);
  });
}

// Load student queries / enquiries (Query System)
async function loadEnquiries() {
  const enquiriesContainer = document.getElementById('enquiries-list');
  if (!enquiriesContainer) return;

  try {
    const data = await apiFetch('/student/enquiries');
    const enquiries = data.enquiries;

    if (enquiries.length === 0) {
      enquiriesContainer.innerHTML = `
        <div class="text-center text-muted p-5 glass-panel">
          <i class="bi bi-question-circle fs-1 d-block mb-3"></i>
          <span>No queries submitted yet. Use the form above to submit your query.</span>
        </div>
      `;
      return;
    }

    enquiriesContainer.innerHTML = '';
    enquiries.forEach(enq => {
      const statusBadge = enq.status === 'pending'
        ? `<span class="badge-custom badge-pending">Pending Response</span>`
        : `<span class="badge-custom badge-resolved">Resolved</span>`;

      const card = document.createElement('div');
      card.className = 'glass-panel p-4 mb-3';
      card.innerHTML = `
        <div class="d-flex justify-content-between align-items-start mb-2">
          <h5 class="text-white mb-0">${enq.subject}</h5>
          ${statusBadge}
        </div>
        <p class="text-white-50 mb-3">${enq.message}</p>
        
        ${
          enq.response 
            ? `
              <div class="p-3 rounded mt-2" style="background: rgba(99, 102, 241, 0.05); border-left: 3px solid var(--primary);">
                <small class="text-muted d-block mb-1">Response from Placement Cell:</small>
                <span class="text-white">${enq.response}</span>
              </div>
            `
            : `<small class="text-muted">Submitted on ${new Date(enq.created_at).toLocaleDateString()}</small>`
        }
      `;
      enquiriesContainer.appendChild(card);
    });
  } catch (err) {
    showToast(err.message, 'danger');
  }
}
