document.addEventListener('DOMContentLoaded', () => {
  // Role toggle in registration form
  const roleSelect = document.getElementById('register-role');
  const studentFields = document.getElementById('student-specific-fields');

  if (roleSelect && studentFields) {
    roleSelect.addEventListener('change', () => {
      if (roleSelect.value === 'student') {
        studentFields.style.display = 'block';
        // Make student fields required
        document.getElementById('register-department').setAttribute('required', 'required');
        document.getElementById('register-cgpa').setAttribute('required', 'required');
      } else {
        studentFields.style.display = 'none';
        // Remove required attribute
        document.getElementById('register-department').removeAttribute('required');
        document.getElementById('register-cgpa').removeAttribute('required');
      }
    });
  }

  // Handle Registration Submit
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const name = document.getElementById('register-name').value.trim();
      const email = document.getElementById('register-email').value.trim();
      const password = document.getElementById('register-password').value;
      const role = document.getElementById('register-role').value;
      
      const body = { name, email, password, role };

      if (role === 'student') {
        body.phone = document.getElementById('register-phone').value.trim();
        body.department = document.getElementById('register-department').value;
        body.cgpa = document.getElementById('register-cgpa').value;
        body.resume_url = document.getElementById('register-resume').value.trim();
      }

      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });

        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || 'Registration failed');
        }

        showToast('Registration successful! Redirecting to login...', 'success');
        setTimeout(() => {
          window.location.href = '/login.html';
        }, 1500);
      } catch (err) {
        showToast(err.message, 'danger');
      }
    });
  }

  // Handle Login Submit
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;

      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Login failed');
        }

        // Save token and user details
        setToken(data.token);
        setUser(data.user);

        showToast('Login successful! Redirecting...', 'success');
        setTimeout(() => {
          if (data.user.role === 'admin') {
            window.location.href = '/admin.html';
          } else {
            window.location.href = '/student.html';
          }
        }, 1000);
      } catch (err) {
        showToast(err.message, 'danger');
      }
    });
  }
});
