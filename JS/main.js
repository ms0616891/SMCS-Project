// main.js
// يعتمد على وجود allData من data.js و الدوال من utils.js

document.addEventListener('DOMContentLoaded', () => {

  // عناصر
  const loginOverlay = document.getElementById('loginOverlay');
  const loginBtn = document.getElementById('loginBtn');
  const usernameInput = document.getElementById('usernameInput');
  const passwordInput = document.getElementById('passwordInput');
  const loginMessage = document.getElementById('loginMessage');

  const mainContent = document.getElementById('mainContent');
  const welcomeText = document.getElementById('welcomeText');

  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  const resultsArea = document.getElementById('resultsArea');

  const logoutBtn = document.getElementById('logoutBtn');
  const toggleTheme = document.getElementById('toggleTheme');

  // بيانات الدخول الثابتة (للأغراض التعليمية)
  const AUTH_USER = 'doctor';
  const AUTH_PASS = '123';

  // لمنع كشف الرقم القومي أكثر من مرة (map للشاشات)
  const revealedIDs = new Set();

  // تهيئة من localStorage (آخر بحث)
  const lastSearch = localStorage.getItem('lastSearch');
  if (lastSearch) searchInput.value = lastSearch;

  // --- وظائف تسجيل الدخول ---
  function doLogin() {
    const user = usernameInput.value.trim();
    const pass = passwordInput.value;
    if (user === AUTH_USER && pass === AUTH_PASS) {
      loginOverlay.classList.add('hidden');
      mainContent.classList.remove('hidden');
      welcomeText.textContent = `مرحبًا، د. ${user}`;
      // حفظ حالة تسجيل الدخول (يمكن توسيعها لاحقًا)
      sessionStorage.setItem('isLoggedIn', '1');
      // تركيز على حقل البحث بعد الدخول
      setTimeout(() => searchInput.focus(), 150);
    } else {
      loginMessage.classList.remove('hidden');
      setTimeout(() => loginMessage.classList.add('hidden'), 3000);
    }
  }

  loginBtn.addEventListener('click', doLogin);
  // دعم Enter في حقول الدخول
  usernameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doLogin(); });
  passwordInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doLogin(); });

  // --- البحث بالرقم القومي (مطابق تمامًا) ---
  function clearResults() {
    resultsArea.innerHTML = '';
    resultsArea.classList.remove('active');
    resultsArea.classList.add('hidden');
  }

  function showLoading() {
    resultsArea.classList.remove('hidden');
    resultsArea.innerHTML = `<p style="text-align:center;padding:18px">جارِ البحث... <i class="fas fa-spinner fa-spin"></i></p>`;
    resultsArea.classList.add('active');
  }

  function displayResults(person) {
  // تأكد من تنظيف النتائج القديمة
  resultsArea.innerHTML = '';

  const heartClass = getHeartClass(person.heart);
  const masked = maskNationalID(person.nationalID);

  resultsArea.innerHTML = `
    <div class="table-title">
      <i class="fas fa-user-injured"></i> تفاصيل المواطن
    </div>
    <table class="data-table" role="table" aria-label="تفاصيل المواطن">
      <thead>
        <tr><th>البيان</th><th>القيمة</th></tr>
      </thead>
      <tbody>
        <tr>
          <td><i class="fas fa-user"></i> الاسم</td>
          <td>${escapeHtml(person.name)}</td>
        </tr>

        <tr>
          <td><i class="fas fa-fingerprint"></i> الرقم القومي</td>
          <td>
            ${escapeHtml(masked)}
            <span class="show-full-id" role="button" tabindex="0" data-full-id="${escapeHtmlAttr(person.nationalID)}">(إظهار)</span>
          </td>
        </tr>

        <tr>
          <td><i class="fas fa-city"></i> المحافظة</td>
          <td>${escapeHtml(person.governorate)}</td>
        </tr>

        <tr>
          <td><i class="fas fa-tint"></i> فصيلة الدم</td>
          <td>${escapeHtml(person.bloodType)}</td>
        </tr>

        <tr>
          <td><i class="fas fa-allergies"></i> الحساسية</td>
          <td>${escapeHtml(person.allergy)}</td>
        </tr>

        <tr>
          <td><i class="fas fa-disease"></i> المرض المزمن</td>
          <td>${escapeHtml(person.chronic)}</td>
        </tr>

        <tr>
          <td><i class="fas fa-heartbeat"></i> كفاءة القلب</td>
          <td class="${heartClass}">${escapeHtml(person.heart)}</td>
        </tr>
      </tbody>
    </table>
  `;

  resultsArea.classList.remove('hidden');
  void resultsArea.offsetWidth;
  resultsArea.classList.add('active');

  const sh = resultsArea.querySelector('.show-full-id');
  if (sh) {
    sh.addEventListener('click', handleRevealClick);
    sh.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') handleRevealClick.call(sh, e);
    });
  }
}


  // كشف الرقم القومي — يسمح بمرة واحدة فقط لكل نتيجة على الواجهة
  function handleRevealClick(e) {
    const el = e.currentTarget || this;
    const full = el.getAttribute('data-full-id');
    if (!full) return;
    if (revealedIDs.has(full)) {
      // إذا كان مكشوفًا مسبقًا ما نعملش حاجة
      el.parentNode.innerHTML = escapeHtml(full);
      return;
    }
    // استبدال المحتوى بالنص الكامل
    el.parentNode.innerHTML = escapeHtml(full);
    revealedIDs.add(full);
  }

  // منع XSS بسيط (نظيف للعرض فقط)
  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replaceAll('&','&amp;')
      .replaceAll('<','&lt;')
      .replaceAll('>','&gt;')
      .replaceAll('"','&quot;')
      .replaceAll("'",'&#39;');
  }
  function escapeHtmlAttr(str){ return escapeHtml(str).replaceAll('"','&quot;'); }

  // تنفيذ عملية البحث (مطابقة كاملة)
  function doSearch() {
    const id = searchInput.value.trim();
    if (!id) {
      alert('من فضلك أدخل الرقم القومي للبحث');
      clearResults();
      return;
    }

    // حفظ آخر بحث
    localStorage.setItem('lastSearch', id);

    // عرض loading لبديل تجربة أقرب للواقعية
    showLoading();

    // محاكاة طلب قصير (يمكن استبداله باستدعاء API لاحقًا)
    setTimeout(() => {
      // بحث مطابق تمامًا على nationalID
      const person = allData.find(p => p.nationalID === id);
      if (person) {
        displayResults(person);
      } else {
        resultsArea.innerHTML = `<p style="text-align:center;padding:14px">لم يتم العثور على هذا الرقم القومي</p>`;
        resultsArea.classList.add('active');
      }
    }, 550);
  }

  searchBtn.addEventListener('click', doSearch);
  // دعم Enter على حقل البحث
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') doSearch();
  });

  // --- تسجيل خروج ---
  logoutBtn.addEventListener('click', () => {
    sessionStorage.removeItem('isLoggedIn');
    mainContent.classList.add('hidden');
    loginOverlay.classList.remove('hidden');
    // تنظيف واجهة
    clearResults();
    usernameInput.value = '';
    passwordInput.value = '';
    searchInput.value = '';
    revealedIDs.clear();
  });

  // --- تبديل الوضع (Dark Mode بسيط) ---
  toggleTheme.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    // نمط سريع للـ dark mode (يمكن توسيعه)
    if (isDark) {
      document.documentElement.style.setProperty('--primary','#0b8680');
      document.documentElement.style.setProperty('--accent','#037f7a');
      document.documentElement.style.setProperty('--bg','rgba(20,20,20,0.6)');
      document.body.style.background = '#0e2a2a';
      toggleTheme.textContent = '☀️';
    } else {
      document.documentElement.style.setProperty('--primary','#007b83');
      document.documentElement.style.setProperty('--accent','#00b6c9');
      document.documentElement.style.setProperty('--bg','rgba(255,255,255,0.4)');
      document.body.style.background = '';
      toggleTheme.textContent = '🌙';
    }
  });

  // --- إذا كانت الجلسة محفوظه (اختياري) ---
  if (sessionStorage.getItem('isLoggedIn') === '1') {
    loginOverlay.classList.add('hidden');
    mainContent.classList.remove('hidden');
  }
});
