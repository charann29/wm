(function () {
  var SHEET_URL = 'https://script.google.com/macros/s/AKfycbyHxeqvaO_YJasTs5UUqGSbTjR8PrbLmSiXvN0Kd5zz45QreGWTcyROrZm-tqEpgiTl/exec';

  // Detect course name from page title (text before " — ")
  var pageTitle = document.title || '';
  var courseName = pageTitle.split('—')[0].replace(/\u00a0/g, ' ').trim() || 'Unknown';
  var sourcePage = location.pathname || '/';

  // Inject modal CSS
  var style = document.createElement('style');
  style.textContent = [
    '.enroll-overlay{position:fixed;inset:0;z-index:9999;background:rgba(26,15,10,.65);backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:20px}',
    '.enroll-overlay.open{display:flex}',
    '.enroll-box{background:#FDF9F3;border-radius:20px;width:100%;max-width:420px;padding:40px 32px 32px;position:relative;box-shadow:0 24px 80px rgba(0,0,0,.35);animation:enroll-in .25s ease}',
    '@keyframes enroll-in{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}',
    '.enroll-close{position:absolute;top:16px;right:16px;width:32px;height:32px;border-radius:50%;border:1px solid #E8DDC9;background:transparent;font-size:18px;color:#7A6B5C;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .2s}',
    '.enroll-close:hover{background:#F5EBEC;color:#7A1F2B}',
    '.enroll-box .eb-badge{font-family:"JetBrains Mono",monospace;font-size:10px;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:#7A1F2B;margin-bottom:8px}',
    '.enroll-box h2{font-family:"Rethink Sans",sans-serif;font-size:26px;font-weight:800;letter-spacing:-.025em;line-height:1.1;color:#1A0F0A;margin-bottom:6px}',
    '.enroll-box .eb-sub{font-size:14px;color:#7A6B5C;margin-bottom:28px;line-height:1.5}',
    '.enroll-box .eb-sub strong{color:#D4A857;font-weight:600}',
    '.eb-field{margin-bottom:16px}',
    '.eb-field label{display:block;font-family:"JetBrains Mono",monospace;font-size:10px;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:#4A3D34;margin-bottom:6px}',
    '.eb-field input{width:100%;padding:14px 16px;border:1.5px solid #E8DDC9;border-radius:10px;font-family:"Rethink Sans",sans-serif;font-size:15px;color:#1A0F0A;background:#FFF;transition:border-color .2s;outline:none}',
    '.eb-field input:focus{border-color:#D4A857}',
    '.eb-field input::placeholder{color:#bbb}',
    '.eb-submit{width:100%;padding:16px;background:#D4A857;color:#5C1620;font-family:"Rethink Sans",sans-serif;font-size:16px;font-weight:700;border:none;border-radius:999px;cursor:pointer;transition:background .2s,transform .15s;box-shadow:0 6px 24px rgba(212,168,87,.3);margin-top:8px}',
    '.eb-submit:hover{background:#E8BC5E;transform:translateY(-1px)}',
    '.eb-submit:disabled{opacity:.6;cursor:not-allowed;transform:none}',
    '.eb-note{text-align:center;font-family:"JetBrains Mono",monospace;font-size:10px;color:#7A6B5C;letter-spacing:.06em;margin-top:14px}',
    '.eb-success{text-align:center;padding:32px 0}',
    '.eb-success .check-circle{width:56px;height:56px;background:#2E7D32;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:28px;margin-bottom:16px}',
    '.eb-success h3{font-size:22px;font-weight:800;color:#1A0F0A;margin-bottom:8px}',
    '.eb-success p{font-size:14px;color:#4A3D34;line-height:1.55}',
    '.eb-error{color:#7A1F2B;font-size:13px;text-align:center;margin-top:12px;display:none}'
  ].join('\n');
  document.head.appendChild(style);

  // Inject modal HTML
  var overlay = document.createElement('div');
  overlay.className = 'enroll-overlay';
  overlay.id = 'enrollModal';
  overlay.innerHTML = [
    '<div class="enroll-box">',
    '  <button class="enroll-close" id="enrollClose">&times;</button>',
    '  <div id="enrollForm">',
    '    <div class="eb-badge">Reserve your seat</div>',
    '    <h2>Enroll — ₹249</h2>',
    '    <p class="eb-sub"><strong>' + courseName + '</strong> · Live workshop · 7-day refund</p>',
    '    <div class="eb-field"><label>Full name</label><input type="text" id="ebName" placeholder="e.g. Priya Sharma" required></div>',
    '    <div class="eb-field"><label>Email</label><input type="email" id="ebEmail" placeholder="you@company.com" required></div>',
    '    <div class="eb-field"><label>Phone (WhatsApp)</label><input type="tel" id="ebPhone" placeholder="9876543210" required></div>',
    '    <button class="eb-submit" id="ebSubmit">Reserve my seat — ₹249</button>',
    '    <div class="eb-error" id="ebError"></div>',
    '    <div class="eb-note">We\'ll send joining details to your email &amp; WhatsApp</div>',
    '  </div>',
    '  <div id="enrollSuccess" class="eb-success" style="display:none">',
    '    <div class="check-circle">✓</div>',
    '    <h3>You\'re in!</h3>',
    '    <p>Check your email &amp; WhatsApp for joining details. See you this weekend.</p>',
    '  </div>',
    '</div>'
  ].join('\n');
  document.body.appendChild(overlay);

  // Open / close
  function openModal() { overlay.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closeModal() { overlay.classList.remove('open'); document.body.style.overflow = ''; }

  document.getElementById('enrollClose').addEventListener('click', closeModal);
  overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  // Intercept all enroll/register CTA clicks
  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href="#enroll"], a[href="#register"], .nav-cta, .bar-cta, .sticky-cta .btn-gold');
    if (!link) {
      // Also catch buttons with onclick that scroll to #enroll
      var btn = e.target.closest('button.btn-primary, .sticky-bar .btn-primary');
      if (btn) { e.preventDefault(); e.stopPropagation(); openModal(); return; }
      return;
    }
    var href = link.getAttribute('href');
    if (href === '#enroll' || href === '#register') {
      e.preventDefault();
      e.stopPropagation();
      openModal();
    }
  });

  // Submit
  document.getElementById('ebSubmit').addEventListener('click', function () {
    var name = document.getElementById('ebName').value.trim();
    var email = document.getElementById('ebEmail').value.trim();
    var phone = document.getElementById('ebPhone').value.trim();
    var errEl = document.getElementById('ebError');
    errEl.style.display = 'none';

    if (!name || !email || !phone) {
      errEl.textContent = 'Please fill in all fields.';
      errEl.style.display = 'block';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errEl.textContent = 'Please enter a valid email.';
      errEl.style.display = 'block';
      return;
    }
    if (!/^\d{10,15}$/.test(phone.replace(/[\s\-\+]/g, ''))) {
      errEl.textContent = 'Please enter a valid phone number.';
      errEl.style.display = 'block';
      return;
    }

    var btn = this;
    btn.disabled = true;
    btn.textContent = 'Reserving…';

    fetch(SHEET_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name,
        email: email,
        phone: phone,
        course: courseName,
        source: sourcePage
      })
    }).then(function () {
      document.getElementById('enrollForm').style.display = 'none';
      document.getElementById('enrollSuccess').style.display = 'block';
    }).catch(function () {
      errEl.textContent = 'Something went wrong. Please try again.';
      errEl.style.display = 'block';
      btn.disabled = false;
      btn.textContent = 'Reserve my seat — ₹249';
    });
  });
})();
