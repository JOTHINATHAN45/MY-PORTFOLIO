/**
 * Jothinathan B - Portfolio Script
 * Manages accessibility features, keyboard trapping, dark/light theme switching, 
 * active navigation, interactive filtering, and accessible form validations.
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileMenu();
  highlightActiveLink();
  initContactForm();
  initSkillsFilter();
  forceDownloadLinks();
});

/**
 * --- Theme Controller ---
 * Handles Dark/Light mode, caching preference, and setting accessible state.
 */
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  if (!themeToggleBtn) return;

  const currentTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);
  updateThemeUI(currentTheme);

  themeToggleBtn.addEventListener('click', () => {
    const nextTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('theme', nextTheme);
    updateThemeUI(nextTheme);
  });
}

function updateThemeUI(theme) {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  
  if (theme === 'dark') {
    btn.setAttribute('aria-label', 'Switch to light theme');
    btn.setAttribute('title', 'Switch to light theme');
  } else {
    btn.setAttribute('aria-label', 'Switch to dark theme');
    btn.setAttribute('title', 'Switch to dark theme');
  }
}

/**
 * --- Accessible Mobile Menu ---
 * Toggles mobile drawer, manages aria-expanded, traps/returns focus.
 */
function initMobileMenu() {
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  
  if (!menuToggle || !navLinks) return;

  menuToggle.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    toggleMenu(!isExpanded);
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!menuToggle.contains(e.target) && !navLinks.contains(e.target) && navLinks.classList.contains('open')) {
      toggleMenu(false);
    }
  });

  // Close menu on Escape key press
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      toggleMenu(false);
      menuToggle.focus();
    }
  });

  function toggleMenu(isOpen) {
    menuToggle.setAttribute('aria-expanded', isOpen);
    navLinks.classList.toggle('open', isOpen);
    
    // Accessibility: prevent screen-readers from reading items if closed (on mobile viewport size)
    if (window.innerWidth < 768) {
      if (isOpen) {
        navLinks.removeAttribute('aria-hidden');
      } else {
        navLinks.setAttribute('aria-hidden', 'true');
      }
    }
  }

  // Adjust aria-hidden on window resize
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) {
      navLinks.removeAttribute('aria-hidden');
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    } else if (!navLinks.classList.contains('open')) {
      navLinks.setAttribute('aria-hidden', 'true');
    }
  });
}

/**
 * --- Active Navigation Link Indicator ---
 */
function highlightActiveLink() {
  const navLinks = document.querySelectorAll('.nav-link');
  const path = window.location.pathname;
  const pageName = path.split('/').pop() || 'index.html';

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === pageName) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    }
  });
}

/**
 * --- Accessible Contact Form Validation ---
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const statusContainer = document.getElementById('form-status');
  
  if (!form || !statusContainer) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Clear previous status
    statusContainer.className = 'form-status';
    statusContainer.innerHTML = '';
    statusContainer.style.display = 'none';

    let hasErrors = false;
    let firstErrorField = null;

    // Validate Full Name
    const nameInput = document.getElementById('fullname');
    if (!nameInput.value.trim()) {
      invalidateField(nameInput, 'Please enter your full name.');
      hasErrors = true;
      if (!firstErrorField) firstErrorField = nameInput;
    } else {
      validateField(nameInput);
    }

    // Validate Email
    const emailInput = document.getElementById('email');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailInput.value.trim()) {
      invalidateField(emailInput, 'Please enter your email address.');
      hasErrors = true;
      if (!firstErrorField) firstErrorField = emailInput;
    } else if (!emailRegex.test(emailInput.value.trim())) {
      invalidateField(emailInput, 'Please enter a valid email address (e.g. name@example.com).');
      hasErrors = true;
      if (!firstErrorField) firstErrorField = emailInput;
    } else {
      validateField(emailInput);
    }

    // Validate Subject
    const subjectInput = document.getElementById('subject');
    if (!subjectInput.value.trim()) {
      invalidateField(subjectInput, 'Please enter a subject.');
      hasErrors = true;
      if (!firstErrorField) firstErrorField = subjectInput;
    } else {
      validateField(subjectInput);
    }

    // Validate Message
    const messageInput = document.getElementById('message');
    if (!messageInput.value.trim()) {
      invalidateField(messageInput, 'Please enter your message.');
      hasErrors = true;
      if (!firstErrorField) firstErrorField = messageInput;
    } else {
      validateField(messageInput);
    }

    if (hasErrors) {
      statusContainer.classList.add('error');
      statusContainer.innerHTML = '<p>Please correct the errors in the form before submitting.</p>';
      statusContainer.style.display = 'block';
      if (firstErrorField) {
        firstErrorField.focus();
      }
    } else {
      // Send message via Web3Forms
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn.textContent;
      
      submitBtn.textContent = 'Sending...';
      submitBtn.disabled = true;
      
      const accessKeyInput = form.querySelector('input[name="access_key"]');
      const accessKey = accessKeyInput ? accessKeyInput.value : 'YOUR_ACCESS_KEY_HERE';
      
      if (accessKey === 'YOUR_ACCESS_KEY_HERE') {
        // Fallback: open mailto link so the message can actually be sent via email client
        const nameVal = nameInput.value.trim();
        const emailVal = emailInput.value.trim();
        const subjectVal = subjectInput.value.trim();
        const messageVal = messageInput.value.trim();

        const mailtoBody = `Name: ${nameVal}\nEmail: ${emailVal}\n\n${messageVal}`;
        const mailtoLink = `mailto:b.jothinathan.2006@gmail.com?subject=${encodeURIComponent(subjectVal)}&body=${encodeURIComponent(mailtoBody)}`;

        statusContainer.classList.add('success');
        statusContainer.innerHTML = '<p><strong>Opening your email client...</strong> Your default email app will open with the message pre-filled. Just click Send there to deliver your message to Jothinathan!</p>';
        statusContainer.style.display = 'block';
        
        setTimeout(() => {
          window.location.href = mailtoLink;
          submitBtn.textContent = originalBtnText;
          submitBtn.disabled = false;
          form.reset();
          form.querySelectorAll('.form-input').forEach(input => {
            input.removeAttribute('aria-invalid');
          });
        }, 800);
      } else {
        const formData = new FormData(form);
        
        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData
        })
        .then(async (response) => {
          const json = await response.json();
          if (response.status === 200) {
            statusContainer.classList.add('success');
            statusContainer.innerHTML = '<p>Thank you! Your message has been sent successfully. Jothinathan B will get back to you shortly.</p>';
            statusContainer.style.display = 'block';
            form.reset();
            form.querySelectorAll('.form-input').forEach(input => {
              input.removeAttribute('aria-invalid');
            });
          } else {
            statusContainer.classList.add('error');
            statusContainer.innerHTML = `<p>Error: ${json.message || 'Something went wrong.'}</p>`;
            statusContainer.style.display = 'block';
          }
        })
        .catch(() => {
          statusContainer.classList.add('error');
          statusContainer.innerHTML = '<p>Network error. Failed to send message. Please try again later.</p>';
          statusContainer.style.display = 'block';
        })
        .finally(() => {
          submitBtn.textContent = originalBtnText;
          submitBtn.disabled = false;
        });
      }
    }
  });

  function invalidateField(input, message) {
    input.setAttribute('aria-invalid', 'true');
    const errorEl = document.getElementById(`${input.id}-error`);
    if (errorEl) {
      errorEl.textContent = message;
    }
  }

  function validateField(input) {
    input.setAttribute('aria-invalid', 'false');
    const errorEl = document.getElementById(`${input.id}-error`);
    if (errorEl) {
      errorEl.textContent = '';
    }
  }

  // Real-time inline field validation feedback on blur
  form.querySelectorAll('.form-input').forEach(input => {
    input.addEventListener('blur', () => {
      if (input.value.trim()) {
        if (input.id === 'email') {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(input.value.trim())) {
            invalidateField(input, 'Please enter a valid email address.');
            return;
          }
        }
        validateField(input);
      }
    });
  });
}

/**
 * --- Interactive Skills and Certifications Filter ---
 */
function initSkillsFilter() {
  const filterBtns = document.querySelectorAll('.skills-filter-nav .filter-btn');
  const skillCards = document.querySelectorAll('.skills-grid .skill-card');

  if (filterBtns.length === 0 || skillCards.length === 0) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Manage active visual state and ARIA state
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const filterValue = btn.getAttribute('data-filter');

      skillCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'block';
          // Smooth fade-in
          card.animate([
            { opacity: 0, transform: 'translateY(10px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ], { duration: 250, ease: 'ease-out', fill: 'forwards' });
        } else {
          card.style.display = 'none';
        }
      });
    });

    // Support keyboard activation for filter buttons
    btn.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        btn.click();
      }
    });
  });
}
/**
 * --- Force File Download ---
 * Intercepts resume download links and forces a true Save-As dialog
 * instead of the browser opening the PDF inline.
 */
function forceDownloadLinks() {
  const downloadLinks = document.querySelectorAll('a[download]');

  downloadLinks.forEach(link => {
    link.addEventListener('click', function (e) {
      e.preventDefault();

      const href = this.getAttribute('href');
      const filename = this.getAttribute('download') || 'resume.pdf';

      fetch(href)
        .then(response => {
          if (!response.ok) throw new Error('File not found');
          return response.blob();
        })
        .then(blob => {
          const blobUrl = URL.createObjectURL(blob);
          const tempLink = document.createElement('a');
          tempLink.href = blobUrl;
          tempLink.download = filename;
          document.body.appendChild(tempLink);
          tempLink.click();
          document.body.removeChild(tempLink);
          // Free memory
          setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
        })
        .catch(() => {
          // Fallback: open in new tab if fetch fails
          window.open(href, '_blank');
        });
    });
  });
}
