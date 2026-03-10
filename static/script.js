/* ================================================
   DataMask Pro — script.js
   No external URLs. All local only.
================================================ */

/* ── LOGIN PAGE ─────────────────────────────── */
function initLogin() {
  const form        = document.getElementById('loginForm');
  const emailInput  = document.getElementById('email');
  const pwInput     = document.getElementById('password');
  const emailErr    = document.getElementById('emailErr');
  const passwordErr = document.getElementById('passwordErr');
  const togglePw    = document.getElementById('togglePw');
  const loginBtn    = document.getElementById('loginBtn');

  if (!form) return;

  // Toggle password visibility
  togglePw.addEventListener('click', () => {
    pwInput.type = pwInput.type === 'password' ? 'text' : 'password';
    togglePw.textContent = pwInput.type === 'password' ? '👁' : '🙈';
  });

  // Validate fields
  function validateEmail(val) {
    if (!val) return 'Email is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Enter a valid email address.';
    return '';
  }
  function validatePassword(val) {
    if (!val) return 'Password is required.';
    if (val.length < 6) return 'Password must be at least 6 characters.';
    return '';
  }

  emailInput.addEventListener('blur', () => {
    const e = validateEmail(emailInput.value.trim());
    emailErr.textContent = e;
    emailInput.classList.toggle('invalid', !!e);
  });

  pwInput.addEventListener('blur', () => {
    const e = validatePassword(pwInput.value);
    passwordErr.textContent = e;
    pwInput.classList.toggle('invalid', !!e);
  });

  form.addEventListener('submit', (e) => {
    const eErr = validateEmail(emailInput.value.trim());
    const pErr = validatePassword(pwInput.value);
    emailErr.textContent    = eErr;
    passwordErr.textContent = pErr;
    emailInput.classList.toggle('invalid', !!eErr);
    pwInput.classList.toggle('invalid', !!pErr);

    if (eErr || pErr) { e.preventDefault(); return; }

    loginBtn.disabled    = true;
    loginBtn.textContent = 'Signing in...';
  });

  // Auto-dismiss error alert after 4 seconds
  const alert = document.getElementById('alertBox');
  if (alert) {
    setTimeout(() => {
      alert.style.transition = 'opacity 0.5s';
      alert.style.opacity    = '0';
      setTimeout(() => alert.remove(), 500);
    }, 4000);
  }
}

/* ── DASHBOARD PAGE ─────────────────────────── */
function initDashboard() {
  const dropzone      = document.getElementById('dropzone');
  const fileInput     = document.getElementById('fileInput');
  const previewBox    = document.getElementById('previewBox');
  const previewImg    = document.getElementById('previewImg');
  const fileInfo      = document.getElementById('fileInfo');
  const removeBtn     = document.getElementById('removeBtn');
  const processBtn    = document.getElementById('processBtn');
  const uploadForm    = document.getElementById('uploadForm');
  const loadingOverlay= document.getElementById('loadingOverlay');
  const docChips      = document.querySelectorAll('.doc-chip');

  if (!dropzone) return;

  // Doc type chip selection
  docChips.forEach(chip => {
    chip.addEventListener('click', () => {
      docChips.forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
    });
  });
  // Set first chip as selected by default
  if (docChips.length) docChips[0].classList.add('selected');

  // File input change
  fileInput.addEventListener('change', () => {
    if (fileInput.files.length) showPreview(fileInput.files[0]);
  });

  // Drag & drop
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('over');
  });
  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('over');
  });
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('over');
    const file = e.dataTransfer.files[0];
    if (file && isImage(file)) {
      const dt = new DataTransfer();
      dt.items.add(file);
      fileInput.files = dt.files;
      showPreview(file);
    } else if (file) {
      alert('Please drop an image file (PNG, JPG, JPEG, GIF, BMP, WEBP).');
    }
  });

  function isImage(file) {
    return /^image\/(png|jpe?g|gif|bmp|webp)$/i.test(file.type);
  }

  function formatSize(bytes) {
    if (bytes < 1024)        return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function showPreview(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      previewImg.src      = e.target.result;
      dropzone.style.display  = 'none';
      previewBox.style.display = 'block';
      fileInfo.textContent = file.name + ' — ' + formatSize(file.size);
      processBtn.disabled  = false;
    };
    reader.readAsDataURL(file);
  }

  // Remove file
  removeBtn.addEventListener('click', () => {
    fileInput.value          = '';
    previewImg.src           = '';
    previewBox.style.display = 'none';
    dropzone.style.display   = 'block';
    processBtn.disabled      = true;
  });

  // Submit form — show loading overlay
  uploadForm.addEventListener('submit', () => {
    if (fileInput.files.length) {
      loadingOverlay.style.display = 'flex';
      processBtn.disabled          = true;
      processBtn.textContent       = 'Processing...';
    }
  });
}

/* ── RESULT PAGE ────────────────────────────── */
function initResult() {
  // Copy buttons
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id     = btn.getAttribute('data-target');
      const target = document.getElementById(id);
      if (!target) return;

      navigator.clipboard.writeText(target.textContent).then(() => {
        const orig = btn.textContent;
        btn.textContent = '✓ Copied!';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove('copied');
        }, 2000);
      }).catch(() => {
        // Fallback for older browsers
        const ta = document.createElement('textarea');
        ta.value = target.textContent;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      });
    });
  });
}