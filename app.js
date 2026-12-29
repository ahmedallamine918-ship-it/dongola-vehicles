(function () {
  const PAGE_SIZE = 40;
  const LOG_PAGE_SIZE = 50;

  const DEFAULT_CHECKPOINTS = [
    'مدخل دنقلا الجنوبي (طريق شريان الشمال)',
    'مدخل دنقلا الشمالي (طريق السير - حلفا)',
    'جسر دنقلا - السليم (المدخل الشرقي)',
    'نقطة تفتيش الغدار - القولد',
    'بوابة مطار دنقلا',
    'نقطة تفتيش السوق الكبير (وسط دنقلا)'
  ];

  function isoHoursAgo(hours) {
    return new Date(Date.now() - hours * 3600 * 1000).toISOString();
  }

  function createSeedData() {
    const vehicles = [
      {
        id: 'v-101', stateCode: 'ش', plateNumber: '45821', plateCategory: 'ملاكي',
        makeModel: 'تويوتا هايلوكس غمارتين', year: '2020', color: 'أبيض', fuel: 'بنزين',
        chassis: 'MR0FR22G4L1548201', engine: '2TR-8841023',
        ownerName: 'محمد أحمد عثمان إبراهيم', phone: '0912345678',
        nationalId: '11985042310', address: 'دنقلا - حي الملك',
        occupation: 'مزارع وتاجر تمور', licenseExpiry: '2027-08-15',
        status: 'clear', notes: 'سيارة معروفة تتردد يومياً بين السوق الكبير ومزارع السليم.',
        photo: '', photoUrl: '', createdAt: isoHoursAgo(240), updatedAt: isoHoursAgo(240)
      },
      {
        id: 'v-102', stateCode: 'خ', plateNumber: '88310', plateCategory: 'تجاري',
        makeModel: 'ميتسوبيشي كانتر', year: '2016', color: 'أبيض / أزرق', fuel: 'جازولين',
        chassis: 'FE83PG542190', engine: '4D34-901122',
        ownerName: 'عثمان حسن علي الطيب', phone: '0928112233',
        nationalId: '11978091244', address: 'القولد - طريق شريان الشمال',
        occupation: 'نقل بضائع بين الولايات', licenseExpiry: '2027-04-01',
        status: 'clear', notes: 'شاحنة نقل محاصيل ومنتجات زراعية من القولد والخرطوم.',
        photo: '', photoUrl: '', createdAt: isoHoursAgo(180), updatedAt: isoHoursAgo(180)
      },
      {
        id: 'v-103', stateCode: 'ش', plateNumber: '19204', plateCategory: 'أجرة',
        makeModel: 'هيونداي أكسنت', year: '2014', color: 'فضي', fuel: 'بنزين',
        chassis: 'KMHCT41CAEU652198', engine: 'G4FA-443210',
        ownerName: 'خالد إبراهيم محمد النور', phone: '0123456789',
        nationalId: '11991055102', address: 'السليم شرق الجسر',
        occupation: 'سائق تاكسي خط المطار', licenseExpiry: '2026-09-10',
        status: 'review', notes: 'الترخيص منتهي منذ سبتمبر — تم التنبيه بضرورة التجديد في مرور دنقلا.',
        photo: '', photoUrl: '', createdAt: isoHoursAgo(140), updatedAt: isoHoursAgo(140)
      },
      {
        id: 'v-104', stateCode: 'ن ن', plateNumber: '61409', plateCategory: 'ملاكي',
        makeModel: 'تويوتا لاندكروزر برادو', year: '2019', color: 'أسود', fuel: 'بنزين',
        chassis: 'JTEBR3FJ00K112049', engine: '1GR-550192',
        ownerName: 'ياسر عبد الله سليمان', phone: '0915667788',
        nationalId: '11982077319', address: 'عطبرة / مسافر عبر دنقلا',
        occupation: 'أعمال حرة', licenseExpiry: '2027-02-20',
        status: 'flagged', notes: 'تنبيه: بلاغ اشتباه ومطلوبة للمراجعة في نقطة تفتيش المدخل الجنوبي (رقم الملف: د-204). يرجى التثبت من الأوراق وإبلاغ الضابط المناوب.',
        photo: '', photoUrl: '', createdAt: isoHoursAgo(96), updatedAt: isoHoursAgo(96)
      },
      {
        id: 'v-105', stateCode: 'ش', plateNumber: '30512', plateCategory: 'بص',
        makeModel: 'تويوتا هايس سفريات', year: '2017', color: 'أبيض', fuel: 'جازولين',
        chassis: 'JTFSS22P700112840', engine: '2KD-771204',
        ownerName: 'عبد الرحمن صالح مدني', phone: '0911229944',
        nationalId: '11980033491', address: 'أرقو - شرق السوق',
        occupation: 'نقل ركاب (خط دنقلا - أرقو)', licenseExpiry: '2027-11-30',
        status: 'clear', notes: 'تصريح خط ساري، عدد المقاعد 14 راكباً.',
        photo: '', photoUrl: '', createdAt: isoHoursAgo(72), updatedAt: isoHoursAgo(72)
      },
      {
        id: 'v-106', stateCode: 'ح', plateNumber: '1108', plateCategory: 'حكومي',
        makeModel: 'نيسان باترول بيك أب', year: '2021', color: 'رملي', fuel: 'جازولين',
        chassis: 'JN1TANY61Z0445102', engine: 'TB48-209311',
        ownerName: 'إدارة المياه بالولاية الشمالية', phone: '0900112244',
        nationalId: '', address: 'دنقلا - حي الموظفين',
        occupation: 'مركبة خدمة حكومية', licenseExpiry: '2027-12-31',
        status: 'clear', notes: 'مخصصة لفرق الصيانة الدورية لمحطات المياه.',
        photo: '', photoUrl: '', createdAt: isoHoursAgo(50), updatedAt: isoHoursAgo(50)
      }
    ];

    const logs = [
      { id: 'l-1', vehicleId: 'v-101', checkpoint: DEFAULT_CHECKPOINTS[2], direction: 'دخول', driver: '', passengers: 2, cargo: 'تمور قنديلة وبركاوي', note: 'مرور اعتيادي سليم', timestamp: isoHoursAgo(0.6), updatedAt: isoHoursAgo(0.6) },
      { id: 'l-2', vehicleId: 'v-103', checkpoint: DEFAULT_CHECKPOINTS[4], direction: 'مرور داخلي', driver: '', passengers: 3, cargo: 'حقائب مسافرين', note: 'تم تنبيه السائق بانتهاء الترخيص', timestamp: isoHoursAgo(2.1), updatedAt: isoHoursAgo(2.1) },
      { id: 'l-3', vehicleId: 'v-102', checkpoint: DEFAULT_CHECKPOINTS[0], direction: 'دخول', driver: 'عوض الكريم مصطفى', passengers: 2, cargo: 'مواد غذائية وسكر', note: 'أوراق الحمولة مطابقة', timestamp: isoHoursAgo(3.5), updatedAt: isoHoursAgo(3.5) },
      { id: 'l-4', vehicleId: 'v-104', checkpoint: DEFAULT_CHECKPOINTS[3], direction: 'دخول', driver: '', passengers: 1, cargo: '', note: 'تم رصد المركبة وإشعار غرفة المتابعة', timestamp: isoHoursAgo(5.2), updatedAt: isoHoursAgo(5.2) },
      { id: 'l-5', vehicleId: 'v-105', checkpoint: DEFAULT_CHECKPOINTS[1], direction: 'خروج', driver: '', passengers: 12, cargo: 'أمتعة ركاب', note: 'رحلة منتظمة إلى أرقو', timestamp: isoHoursAgo(7.4), updatedAt: isoHoursAgo(7.4) },
      { id: 'l-6', vehicleId: 'v-101', checkpoint: DEFAULT_CHECKPOINTS[5], direction: 'مرور داخلي', driver: '', passengers: 1, cargo: '', note: 'فحص روتيني', timestamp: isoHoursAgo(22), updatedAt: isoHoursAgo(22) },
      { id: 'l-7', vehicleId: 'v-106', checkpoint: DEFAULT_CHECKPOINTS[0], direction: 'خروج', driver: 'بدر الدين عوض', passengers: 4, cargo: 'معدات صيانة مياه', note: 'مهمة رسمية', timestamp: isoHoursAgo(28), updatedAt: isoHoursAgo(28) }
    ];

    return { checkpoints: [...DEFAULT_CHECKPOINTS], activeCheckpoint: DEFAULT_CHECKPOINTS[0], vehicles, logs };
  }

  let state = { checkpoints: [...DEFAULT_CHECKPOINTS], activeCheckpoint: DEFAULT_CHECKPOINTS[0], vehicles: [], logs: [] };
  let lastPassageByVehicle = new Map();
  let passageCountByVehicle = new Map();
  let currentTab = 'search';
  let currentFilter = 'all';
  let searchLimit = PAGE_SIZE;
  let logsLimit = LOG_PAGE_SIZE;
  let formDirection = 'دخول';
  let passageDirection = 'دخول';
  let currentPhotoData = '';
  let editingVehicleId = null;
  let deferredInstallPrompt = null;
  let serverSearchTimer = null;
  let cloudVehicleTotal = null;
  let pendingQueueCount = 0;

  function rebuildPassageIndexes() {
    lastPassageByVehicle = new Map();
    passageCountByVehicle = new Map();
    for (let i = 0; i < state.logs.length; i++) {
      const l = state.logs[i];
      passageCountByVehicle.set(l.vehicleId, (passageCountByVehicle.get(l.vehicleId) || 0) + 1);
      const prev = lastPassageByVehicle.get(l.vehicleId);
      if (!prev || new Date(l.timestamp) > new Date(prev.timestamp)) {
        lastPassageByVehicle.set(l.vehicleId, l);
      }
    }
  }

  async function reloadFromIDB() {
    const [vehicles, logs, cps, activeCp, qItems] = await Promise.all([
      DongolaDB.getAll('vehicles'),
      DongolaDB.getAll('passages'),
      DongolaDB.getMeta('checkpoints', null),
      DongolaDB.getMeta('activeCheckpoint', null),
      DongolaDB.getQueue()
    ]);
    state.vehicles = vehicles || [];
    state.logs = logs || [];
    state.checkpoints = Array.isArray(cps) && cps.length ? cps : [...DEFAULT_CHECKPOINTS];
    state.activeCheckpoint = activeCp && state.checkpoints.includes(activeCp) ? activeCp : state.checkpoints[0];
    pendingQueueCount = qItems.length;
    rebuildPassageIndexes();
  }

  async function refreshQueueBadge() {
    pendingQueueCount = await DongolaDB.count('syncQueue');
    updateCloudUI();
  }

  function normalizeDigits(str) {
    if (!str) return '';
    return String(str)
      .replace(/[٠-٩]/g, d => '0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)])
      .replace(/[۰-۹]/g, d => '0123456789'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)]);
  }

  function normalizeArabic(str) {
    if (!str) return '';
    return normalizeDigits(str)
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[\s\-_\/]+/g, ' ')
      .trim();
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function isExpired(dateStr) {
    if (!dateStr) return false;
    const d = new Date(dateStr + 'T23:59:59');
    return !isNaN(d.getTime()) && d < new Date();
  }

  function formatTime(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso || '';
    const now = new Date();
    const timeStr = d.toLocaleTimeString('ar-SD', { hour: '2-digit', minute: '2-digit' });
    if (d.toDateString() === now.toDateString()) return 'اليوم ' + timeStr;
    return d.toLocaleDateString('ar-SD', { day: 'numeric', month: 'short' }) + ' • ' + timeStr;
  }

  function statusMeta(status) {
    if (status === 'flagged') return { label: 'تنبيه أمني', cls: 'badge-flagged' };
    if (status === 'review') return { label: 'تحت المراجعة', cls: 'badge-review' };
    return { label: 'سليمة', cls: 'badge-clear' };
  }

  function plateClass(v) {
    let cls = 'plate-badge';
    if (v.plateCategory === 'تجاري' || v.plateCategory === 'بص') cls += ' plate-commercial';
    else if (v.plateCategory === 'حكومي') cls += ' plate-gov';
    if (v.status === 'flagged') cls += ' plate-flagged';
    return cls;
  }

  function renderPlate(v) {
    return `<span class="${plateClass(v)}"><span class="plate-state">${escapeHtml(v.stateCode)}</span><span class="plate-num">${escapeHtml(v.plateNumber)}</span></span>`;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    document.getElementById('toast-msg').textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
  }

  function updateHeader() {
    document.getElementById('header-checkpoint-name').textContent = state.activeCheckpoint;
    document.getElementById('f-active-cp-label').textContent = state.activeCheckpoint;
    const totalCount = cloudVehicleTotal && cloudVehicleTotal > state.vehicles.length ? cloudVehicleTotal : state.vehicles.length;
    document.getElementById('header-count-vehicles').textContent = totalCount;
    const flaggedCount = state.vehicles.filter(v => v.status === 'flagged').length;
    document.getElementById('header-count-flagged').textContent = flaggedCount;
    document.getElementById('header-flagged-pill').classList.toggle('hidden', flaggedCount === 0);
    updateCloudUI();
  }

  function updateCloudUI() {
    const pill = document.getElementById('cloud-status-btn');
    const lbl = document.getElementById('cloud-status-label');
    const boxState = document.getElementById('cloud-box-state');
    const boxDetail = document.getElementById('cloud-box-detail');
    const boxCounts = document.getElementById('cloud-box-counts');
    const engineBadge = document.getElementById('storage-engine-badge');
    const loggedOut = document.getElementById('cloud-auth-logged-out');
    const loggedIn = document.getElementById('cloud-auth-logged-in');
    const userEmailEl = document.getElementById('cloud-user-email');

    engineBadge.textContent = DongolaDB.isIndexedDB() ? 'IndexedDB (سعة عالية)' : 'ذاكرة احتياطية';
    pill.className = 'cloud-pill';

    const configured = DongolaCloud.isConfigured();
    const authed = DongolaCloud.isAuthenticated();

    if (!configured) {
      lbl.textContent = 'محلي';
      boxState.textContent = 'الوضع المحلي (غير مربوط بالسحابة بعد)';
      boxDetail.textContent = 'البيانات محفوظة على هذا الجهاز عبر IndexedDB وتتحمل آلاف المركبات. أدخل بيانات Supabase لربط جميع نقاط دنقلا.';
      loggedOut.classList.add('hidden');
      loggedIn.classList.add('hidden');
    } else if (!authed) {
      pill.classList.add('pending');
      lbl.textContent = 'دخول';
      boxState.textContent = 'تم حفظ رابط السحابة — بانتظار دخول المناوب';
      boxDetail.textContent = 'سجّل دخولك بالبريد وكلمة المرور لتبدأ المزامنة الفورية مع نقاط التفتيش.';
      loggedOut.classList.remove('hidden');
      loggedIn.classList.add('hidden');
    } else {
      const userEmail = DongolaCloud.session.user?.email || 'مناوب';
      userEmailEl.textContent = userEmail;
      loggedOut.classList.add('hidden');
      loggedIn.classList.remove('hidden');

      if (!navigator.onLine) {
        pill.classList.add('offline');
        lbl.textContent = pendingQueueCount > 0 ? `أوفلاين (${pendingQueueCount})` : 'أوفلاين';
        boxState.textContent = 'لا يوجد اتصال بالإنترنت — وضع الحفظ المؤقت نشط';
        boxDetail.textContent = 'تُحفظ أي تسجيلات أو عبورات جديدة محلياً وتُرفع للسحابة تلقائياً فور عودة الشبكة.';
      } else if (DongolaCloud.syncing) {
        pill.classList.add('pending');
        lbl.textContent = 'مزامنة...';
        boxState.textContent = 'جارٍ المزامنة مع السحابة...';
      } else if (pendingQueueCount > 0) {
        pill.classList.add('pending');
        lbl.textContent = `معلّق (${pendingQueueCount})`;
        boxState.textContent = `يوجد ${pendingQueueCount} عملية بانتظار الرفع للسحابة`;
        boxDetail.textContent = 'اضغط «مزامنة الآن» لإرسالها فوراً.';
      } else {
        pill.classList.add('online');
        lbl.textContent = 'متصل';
        boxState.textContent = 'متصل بالسحابة ومُحدَّث بالكامل';
        boxDetail.textContent = DongolaCloud.lastSync
          ? `آخر مزامنة: ${formatTime(DongolaCloud.lastSync)}`
          : 'اضغط «مزامنة الآن» لجلب بيانات جميع نقاط دنقلا.';
      }
    }

    const parts = [`المحفوظ محلياً: ${state.vehicles.length} مركبة، ${state.logs.length} عبور`];
    if (cloudVehicleTotal !== null) parts.push(`السحابة: ${cloudVehicleTotal} مركبة`);
    if (pendingQueueCount > 0) parts.push(`بانتظار الرفع: ${pendingQueueCount}`);
    boxCounts.textContent = parts.join(' • ');
  }

  async function runSync(silent = false) {
    if (!DongolaCloud.isAuthenticated() || !navigator.onLine) return;
    try {
      updateCloudUI();
      const res = await DongolaCloud.syncNow();
      if (res && !res.skipped) {
        if (Array.isArray(res.cloudCheckpoints) && res.cloudCheckpoints.length) {
          const merged = Array.from(new Set([...res.cloudCheckpoints, ...state.checkpoints]));
          state.checkpoints = merged;
          if (!state.checkpoints.includes(state.activeCheckpoint)) state.activeCheckpoint = state.checkpoints[0];
          await DongolaDB.setMeta('checkpoints', state.checkpoints);
          await DongolaDB.setMeta('activeCheckpoint', state.activeCheckpoint);
        }
        await reloadFromIDB();
        cloudVehicleTotal = await DongolaCloud.countCloud('vehicles').catch(() => cloudVehicleTotal);
        updateHeader();
        if (currentTab === 'search') renderSearch();
        if (currentTab === 'logs') renderLogs();
        if (currentTab === 'settings') renderSettings();
        if (!silent) {
          showToast(`تمت المزامنة — رُفع ${res.pushed} وجُلب ${res.pulledVehicles} مركبة و${res.pulledPassages} عبور`);
        }
      }
    } catch (err) {
      if (!silent) showToast('خطأ في المزامنة: ' + (err.message || '').slice(0, 60));
    } finally {
      updateCloudUI();
    }
  }

  function getVehicleLogs(vehicleId) {
    return state.logs
      .filter(l => l.vehicleId === vehicleId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  function switchTab(tab) {
    currentTab = tab;
    ['search', 'register', 'logs', 'settings'].forEach(t => {
      document.getElementById('view-' + t).classList.toggle('hidden', t !== tab);
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    if (tab === 'search') renderSearch();
    if (tab === 'logs') renderLogs();
    if (tab === 'settings') renderSettings();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderSearch() {
    const rawQuery = document.getElementById('search-input').value.trim();
    document.getElementById('search-clear-btn').classList.toggle('hidden', !rawQuery);
    const normQ = normalizeArabic(rawQuery);
    const compactQ = normQ.replace(/\s+/g, '');

    const filtered = state.vehicles.filter(v => {
      if (currentFilter === 'flagged' && v.status !== 'flagged') return false;
      if (currentFilter === 'review' && v.status !== 'review') return false;
      if (currentFilter === 'clear' && v.status !== 'clear') return false;
      if (currentFilter === 'expired' && !isExpired(v.licenseExpiry)) return false;
      if (!normQ) return true;
      const haystack = normalizeArabic([
        v.stateCode, v.plateNumber, v.stateCode + v.plateNumber,
        v.ownerName, v.phone, v.nationalId, v.makeModel, v.color,
        v.address, v.chassis, v.plateCategory
      ].join(' '));
      return haystack.includes(normQ) || haystack.replace(/\s+/g, '').includes(compactQ);
    });

    filtered.sort((a, b) => {
      if (a.status === 'flagged' && b.status !== 'flagged') return -1;
      if (b.status === 'flagged' && a.status !== 'flagged') return 1;
      const la = lastPassageByVehicle.get(a.id)?.timestamp || a.createdAt;
      const lb = lastPassageByVehicle.get(b.id)?.timestamp || b.createdAt;
      return new Date(lb) - new Date(la);
    });

    const visible = filtered.slice(0, searchLimit);
    const hasMore = filtered.length > visible.length;

    document.getElementById('search-results-summary').textContent =
      normQ ? `نتائج البحث: ${filtered.length} مركبة` : `المركبات المعروضة: ${visible.length} من ${filtered.length}`;

    const listEl = document.getElementById('search-results-list');
    if (filtered.length === 0) {
      const safeQ = escapeHtml(rawQuery);
      listEl.innerHTML = `
        <div class="card" style="text-align:center; padding:24px 16px;">
          <strong style="font-size:14px;">${rawQuery ? `لا توجد عربة مسجلة تطابق «${safeQ}»` : 'لا توجد مركبات في هذا التصنيف'}</strong>
          <p class="offline-note">${rawQuery ? 'يمكنك تسجيل هذه العربة الآن مع تعبئة البيانات الأولية تلقائياً.' : 'أضف مركبة جديدة أو غيّر عامل التصفية.'}</p>
          ${rawQuery ? `<div><button type="button" id="register-missing-btn" class="btn btn-primary">+ تسجيل «${safeQ}» الآن</button></div>` : ''}
        </div>`;
      const missingBtn = document.getElementById('register-missing-btn');
      if (missingBtn) missingBtn.addEventListener('click', () => openRegisterPrefilled(rawQuery));
      return;
    }

    listEl.innerHTML = visible.map(v => {
      const sm = statusMeta(v.status);
      const vLogCount = passageCountByVehicle.get(v.id) || 0;
      const lastLog = lastPassageByVehicle.get(v.id);
      const exp = isExpired(v.licenseExpiry);
      const isFlagged = v.status === 'flagged';

      return `
        <article class="card ${isFlagged ? 'flagged' : ''}">
          ${isFlagged ? `<div class="alert-banner">تنبيه أمني: ${escapeHtml(v.notes || 'هذه المركبة مطلوبة للمراجعة الفورية')}</div>` : ''}
          <div class="vehicle-meta-row">
            <div style="min-width:0;">
              ${renderPlate(v)}
              <h3 class="vehicle-owner">${escapeHtml(v.ownerName)}</h3>
              <p class="vehicle-sub">${escapeHtml(v.makeModel)}${v.year ? ' (' + escapeHtml(v.year) + ')' : ''} • ${escapeHtml(v.color)} • ${escapeHtml(v.plateCategory)}</p>
            </div>
            <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px; flex-shrink:0;">
              <span class="badge ${sm.cls}">${sm.label}</span>
              ${exp ? `<span class="badge badge-expired">ترخيص منتهي</span>` : ''}
            </div>
          </div>
          <div class="vehicle-foot">
            <span class="tabular-nums" dir="ltr">☎ ${escapeHtml(v.phone)}</span>
            ${v.address ? `<span>• ${escapeHtml(v.address)}</span>` : ''}
            <span style="width:100%;">
              ${lastLog
                ? `آخر عبور: <strong style="color:var(--text);">${escapeHtml(lastLog.checkpoint)}</strong> (${escapeHtml(lastLog.direction)} • ${formatTime(lastLog.timestamp)})`
                : 'لم يُسجّل لها عبور بعد'}
            </span>
          </div>
          <div class="grid-2">
            <button type="button" class="btn btn-sm" data-action="view" data-id="${v.id}">كل البيانات (${vLogCount})</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="log" data-id="${v.id}">تسجيل عبور الآن</button>
          </div>
        </article>`;
    }).join('') + (hasMore ? `
      <div class="load-more-wrap">
        <button type="button" id="search-load-more" class="btn btn-outline-primary btn-sm">
          عرض المزيد (${filtered.length - visible.length} متبقية)
        </button>
      </div>` : '');

    listEl.querySelectorAll('button[data-action="view"]').forEach(b => b.addEventListener('click', () => openDetailModal(b.dataset.id)));
    listEl.querySelectorAll('button[data-action="log"]').forEach(b => b.addEventListener('click', () => openPassageModal(b.dataset.id)));
    const moreBtn = document.getElementById('search-load-more');
    if (moreBtn) moreBtn.addEventListener('click', () => { searchLimit += PAGE_SIZE; renderSearch(); });
  }

  function scheduleServerSearch() {
    clearTimeout(serverSearchTimer);
    if (!DongolaCloud.isAuthenticated() || !navigator.onLine) return;
    const rawQuery = document.getElementById('search-input').value.trim();
    const normQ = normalizeArabic(rawQuery);
    if (normQ.length < 2) return;
    serverSearchTimer = setTimeout(async () => {
      try {
        const remote = await DongolaCloud.searchVehiclesServer(normQ, currentFilter, PAGE_SIZE, 0);
        if (remote && remote.length) {
          const map = new Map(state.vehicles.map(v => [v.id, v]));
          let added = false;
          for (const rv of remote) {
            if (!map.has(rv.id) || (rv.updatedAt && rv.updatedAt > (map.get(rv.id).updatedAt || ''))) {
              map.set(rv.id, rv);
              added = true;
            }
          }
          if (added) {
            state.vehicles = Array.from(map.values());
            renderSearch();
          }
        }
      } catch (e) {}
    }, 420);
  }

  function openRegisterPrefilled(query) {
    resetForm();
    const digitsOnly = normalizeDigits(query).replace(/[^\d]/g, '');
    if (digitsOnly.length >= 2) document.getElementById('f-plate-number').value = digitsOnly;
    else document.getElementById('f-owner-name').value = query;
    switchTab('register');
  }

  async function openDetailModal(vehicleId) {
    const v = state.vehicles.find(x => x.id === vehicleId);
    if (!v) return;
    const sm = statusMeta(v.status);
    const vLogs = getVehicleLogs(v.id);
    const exp = isExpired(v.licenseExpiry);
    const initialPhotoSrc = v.photo || '';

    document.getElementById('detail-modal-body').innerHTML = `
      ${v.status === 'flagged' ? `<div class="alert-banner">⚠ تنبيه أمني نشط: ${escapeHtml(v.notes || 'مطلوبة للمراجعة')}</div>` : ''}
      <div class="card">
        <div class="vehicle-meta-row">
          <div>
            ${renderPlate(v)}
            <h3 class="vehicle-owner" style="font-size:16px;">${escapeHtml(v.ownerName)}</h3>
          </div>
          <span class="badge ${sm.cls}">${sm.label}</span>
        </div>
        <img id="dm-photo-img" src="${initialPhotoSrc}" alt="صورة المركبة" class="photo-preview ${initialPhotoSrc ? '' : 'hidden'}" />
        <div class="grid-2">
          <button type="button" id="dm-log-btn" class="btn btn-primary btn-sm">+ تسجيل عبور الآن</button>
          <a href="tel:${escapeHtml(v.phone)}" class="btn btn-sm">اتصال بالمالك</a>
        </div>
      </div>

      <div class="card">
        <div class="card-title">تفاصيل المركبة</div>
        <div class="detail-grid">
          <div><span>النوع والموديل</span><strong>${escapeHtml(v.makeModel)}</strong></div>
          <div><span>سنة الصنع</span><strong class="tabular-nums">${escapeHtml(v.year || '—')}</strong></div>
          <div><span>اللون</span><strong>${escapeHtml(v.color)}</strong></div>
          <div><span>الفئة</span><strong>${escapeHtml(v.plateCategory)}</strong></div>
          <div><span>الوقود</span><strong>${escapeHtml(v.fuel || '—')}</strong></div>
          <div><span>انتهاء الترخيص</span><strong class="tabular-nums" style="${exp ? 'color:var(--accent);' : ''}">${escapeHtml(v.licenseExpiry || '—')}${exp ? ' (منتهي)' : ''}</strong></div>
          <div><span>رقم الشاسيه</span><strong class="mono" dir="ltr">${escapeHtml(v.chassis || '—')}</strong></div>
          <div><span>رقم الماكينة</span><strong class="mono" dir="ltr">${escapeHtml(v.engine || '—')}</strong></div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">بيانات المالك</div>
        <div class="detail-grid">
          <div><span>رقم الهاتف</span><strong class="tabular-nums" dir="ltr">${escapeHtml(v.phone)}</strong></div>
          <div><span>الرقم الوطني</span><strong class="tabular-nums" dir="ltr">${escapeHtml(v.nationalId || '—')}</strong></div>
          <div><span>السكن / الحي</span><strong>${escapeHtml(v.address || '—')}</strong></div>
          <div><span>المهنة / الجهة</span><strong>${escapeHtml(v.occupation || '—')}</strong></div>
        </div>
        ${v.notes ? `<div style="border-top:1px solid var(--border-soft); padding-top:8px; font-size:12px;"><span class="text-muted" style="display:block;">ملاحظات</span>${escapeHtml(v.notes)}</div>` : ''}
      </div>

      <div class="card">
        <div class="card-title"><span>سجل عبور المركبة</span><span class="text-muted tabular-nums">${vLogs.length} مرة</span></div>
        ${vLogs.length === 0
          ? '<p class="offline-note">لا توجد عمليات عبور مسجلة لهذه المركبة بعد.</p>'
          : vLogs.slice(0, 30).map(l => `
            <div style="padding:9px; border-radius:10px; background:var(--surface-alt); border:1px solid var(--border-soft); font-size:12px;">
              <div class="inline-row">
                <strong>${escapeHtml(l.checkpoint)}</strong>
                <span class="badge" style="color:var(--primary);">${escapeHtml(l.direction)}</span>
              </div>
              <div class="text-muted" style="margin-top:3px;">
                ${formatTime(l.timestamp)}${l.driver ? ' • السائق: ' + escapeHtml(l.driver) : ''}${l.passengers ? ' • ركاب: ' + escapeHtml(l.passengers) : ''}
              </div>
              ${l.cargo || l.note ? `<div style="margin-top:3px;">${escapeHtml([l.cargo ? 'حمولة: ' + l.cargo : '', l.note].filter(Boolean).join(' | '))}</div>` : ''}
            </div>`).join('')}
      </div>

      <div class="grid-3">
        <button type="button" id="dm-copy-btn" class="btn btn-sm">نسخ تقرير</button>
        <button type="button" id="dm-edit-btn" class="btn btn-sm">تعديل</button>
        <button type="button" id="dm-delete-btn" class="btn btn-danger btn-sm">حذف</button>
      </div>`;

    document.getElementById('dm-log-btn').addEventListener('click', () => { closeModal('detail-modal'); openPassageModal(v.id); });
    document.getElementById('dm-copy-btn').addEventListener('click', () => copyVehicleReport(v, vLogs));
    document.getElementById('dm-edit-btn').addEventListener('click', () => { closeModal('detail-modal'); startEditVehicle(v); });
    document.getElementById('dm-delete-btn').addEventListener('click', async () => {
      if (confirm(`هل أنت متأكد من حذف المركبة (${v.stateCode} ${v.plateNumber}) وسجل عبورها؟`)) {
        const deletedObj = { ...v, deletedAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
        state.vehicles = state.vehicles.filter(x => x.id !== v.id);
        state.logs = state.logs.filter(l => l.vehicleId !== v.id);
        await DongolaDB.del('vehicles', v.id);
        await DongolaDB.enqueue({ table: 'vehicles', op: 'upsert', payload: DongolaCloud.toCloudVehicle(deletedObj) });
        rebuildPassageIndexes();
        await refreshQueueBadge();
        updateHeader();
        renderSearch();
        closeModal('detail-modal');
        showToast('تم حذف المركبة بنجاح');
        runSync(true);
      }
    });

    openModal('detail-modal');

    // Fetch signed photo URL from Supabase Storage if photo is stored in the cloud
    if (!initialPhotoSrc && v.photoUrl) {
      const signed = await DongolaCloud.getSignedPhotoUrl(v.photoUrl);
      const imgEl = document.getElementById('dm-photo-img');
      if (signed && imgEl) {
        imgEl.src = signed;
        imgEl.classList.remove('hidden');
      }
    }
  }

  function copyVehicleReport(v, vLogs) {
    const last = vLogs[0];
    const text = [
      'تقرير فحص مركبة — مدينة دنقلا',
      `اللوحة: ${v.stateCode} ${v.plateNumber} (${v.plateCategory})`,
      `المالك: ${v.ownerName}`,
      `الهاتف: ${v.phone}`,
      v.nationalId ? `الرقم الوطني: ${v.nationalId}` : '',
      `العربة: ${v.makeModel} ${v.year || ''} - اللون: ${v.color}`,
      v.chassis ? `الشاسيه: ${v.chassis}` : '',
      `السكن: ${v.address || 'غير محدد'}`,
      `الحالة: ${statusMeta(v.status).label}`,
      v.notes ? `ملاحظات: ${v.notes}` : '',
      last ? `آخر عبور: ${last.checkpoint} (${last.direction}) - ${formatTime(last.timestamp)}` : ''
    ].filter(Boolean).join('\n');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast('تم نسخ التقرير جاهز لواتساب')).catch(() => fallbackCopy(text));
    } else fallbackCopy(text);
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); showToast('تم نسخ التقرير'); } catch (e) { showToast('تعذر النسخ التلقائي'); }
    document.body.removeChild(ta);
  }

  function openPassageModal(vehicleId) {
    const v = state.vehicles.find(x => x.id === vehicleId);
    if (!v) return;
    document.getElementById('p-vehicle-id').value = v.id;
    document.getElementById('p-vehicle-summary').innerHTML = `
      <div style="min-width:0;">
        <div style="font-size:13px; font-weight:700;">${escapeHtml(v.ownerName)}</div>
        <div class="text-muted">${escapeHtml(v.makeModel)} • ${escapeHtml(v.color)}</div>
      </div>${renderPlate(v)}`;
    document.getElementById('p-checkpoint').innerHTML = state.checkpoints.map(cp =>
      `<option value="${escapeHtml(cp)}" ${cp === state.activeCheckpoint ? 'selected' : ''}>${escapeHtml(cp)}</option>`
    ).join('');
    document.getElementById('p-driver').value = '';
    document.getElementById('p-passengers').value = '1';
    document.getElementById('p-cargo').value = '';
    document.getElementById('p-note').value = '';
    setPassageDirection('دخول');
    openModal('passage-modal');
  }

  function setPassageDirection(dir) {
    passageDirection = dir;
    document.querySelectorAll('.p-dir-btn').forEach(b => b.classList.toggle('active', b.dataset.pdir === dir));
  }

  function setFormDirection(dir) {
    formDirection = dir;
    document.querySelectorAll('#f-direction-wrap .dir-btn').forEach(b => b.classList.toggle('active', b.dataset.dir === dir));
  }

  function resetForm() {
    editingVehicleId = null;
    document.getElementById('vehicle-form').reset();
    document.getElementById('f-id').value = '';
    document.getElementById('form-heading').textContent = 'تسجيل عربة جديدة';
    document.getElementById('form-submit-btn').textContent = 'حفظ بيانات العربة وتسجيل العبور';
    document.getElementById('form-cancel-edit-btn').classList.add('hidden');
    document.getElementById('f-log-now-wrap').classList.remove('hidden');
    document.getElementById('f-direction-wrap').classList.remove('hidden');
    document.getElementById('f-log-now').checked = true;
    currentPhotoData = '';
    document.getElementById('f-photo-preview').classList.add('hidden');
    document.getElementById('f-photo-remove').classList.add('hidden');
    setFormDirection('دخول');
  }

  function startEditVehicle(v) {
    editingVehicleId = v.id;
    document.getElementById('f-id').value = v.id;
    document.getElementById('f-state-code').value = v.stateCode || 'ش';
    document.getElementById('f-plate-number').value = v.plateNumber || '';
    document.getElementById('f-plate-category').value = v.plateCategory || 'ملاكي';
    document.getElementById('f-color').value = v.color || '';
    document.getElementById('f-make-model').value = v.makeModel || '';
    document.getElementById('f-year').value = v.year || '';
    document.getElementById('f-fuel').value = v.fuel || 'بنزين';
    document.getElementById('f-license-expiry').value = v.licenseExpiry || '';
    document.getElementById('f-chassis').value = v.chassis || '';
    document.getElementById('f-engine').value = v.engine || '';
    document.getElementById('f-owner-name').value = v.ownerName || '';
    document.getElementById('f-phone').value = v.phone || '';
    document.getElementById('f-national-id').value = v.nationalId || '';
    document.getElementById('f-address').value = v.address || '';
    document.getElementById('f-occupation').value = v.occupation || '';
    document.getElementById('f-status').value = v.status || 'clear';
    document.getElementById('f-notes').value = v.notes || '';
    currentPhotoData = v.photo || '';
    const preview = document.getElementById('f-photo-preview');
    const rem = document.getElementById('f-photo-remove');
    if (currentPhotoData) { preview.src = currentPhotoData; preview.classList.remove('hidden'); rem.classList.remove('hidden'); }
    else { preview.classList.add('hidden'); rem.classList.add('hidden'); }
    document.getElementById('form-heading').textContent = 'تعديل بيانات المركبة';
    document.getElementById('form-submit-btn').textContent = 'حفظ التعديلات';
    document.getElementById('form-cancel-edit-btn').classList.remove('hidden');
    document.getElementById('f-log-now-wrap').classList.add('hidden');
    document.getElementById('f-direction-wrap').classList.add('hidden');
    switchTab('register');
  }

  function handlePhotoUpload(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const maxW = 640;
        let w = img.width, h = img.height;
        if (w > maxW) { h = Math.round(h * (maxW / w)); w = maxW; }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        currentPhotoData = canvas.toDataURL('image/jpeg', 0.65);
        const preview = document.getElementById('f-photo-preview');
        preview.src = currentPhotoData;
        preview.classList.remove('hidden');
        document.getElementById('f-photo-remove').classList.remove('hidden');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function renderLogs() {
    const cpSelect = document.getElementById('log-filter-checkpoint');
    const prevCp = cpSelect.value || 'all';
    cpSelect.innerHTML = `<option value="all">كل نقاط التفتيش</option>` +
      state.checkpoints.map(cp => `<option value="${escapeHtml(cp)}">${escapeHtml(cp)}</option>`).join('');
    cpSelect.value = state.checkpoints.includes(prevCp) ? prevCp : 'all';

    const filterCp = cpSelect.value;
    const filterDir = document.getElementById('log-filter-direction').value;
    const sorted = [...state.logs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    const filtered = sorted.filter(l =>
      (filterCp === 'all' || l.checkpoint === filterCp) &&
      (filterDir === 'all' || l.direction === filterDir)
    );

    const todayStr = new Date().toDateString();
    const todayCount = state.logs.filter(l => new Date(l.timestamp).toDateString() === todayStr).length;
    const flaggedIds = new Set(state.vehicles.filter(v => v.status === 'flagged').map(v => v.id));
    document.getElementById('stat-total-logs').textContent = state.logs.length;
    document.getElementById('stat-today-logs').textContent = todayCount;
    document.getElementById('stat-flagged-logs').textContent = state.logs.filter(l => flaggedIds.has(l.vehicleId)).length;

    const listEl = document.getElementById('logs-list');
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="card" style="text-align:center; padding:22px;"><p class="offline-note">لا توجد عمليات عبور مطابقة للتصفية.</p></div>`;
      return;
    }

    const vMap = new Map(state.vehicles.map(v => [v.id, v]));
    const visible = filtered.slice(0, logsLimit);
    const hasMore = filtered.length > visible.length;

    listEl.innerHTML = visible.map(l => {
      const v = vMap.get(l.vehicleId);
      if (!v) return '';
      const isFlagged = v.status === 'flagged';
      return `
        <div class="card ${isFlagged ? 'flagged' : ''}" style="cursor:pointer; gap:6px;" data-log-vid="${v.id}">
          <div class="inline-row">
            ${renderPlate(v)}
            <span class="badge ${isFlagged ? 'badge-flagged' : ''}" style="${isFlagged ? '' : 'color:var(--primary);'}">
              ${escapeHtml(l.direction)}${isFlagged ? ' • تنبيه' : ''}
            </span>
          </div>
          <strong style="font-size:13px;">${escapeHtml(v.ownerName)}</strong>
          <div class="text-muted">${escapeHtml(l.checkpoint)} • <span class="tabular-nums">${formatTime(l.timestamp)}</span></div>
          ${l.driver || l.cargo || l.note ? `<div style="border-top:1px solid var(--border-soft); padding-top:6px; font-size:12px;">${escapeHtml([l.driver ? 'السائق: ' + l.driver : '', l.cargo ? 'الحمولة: ' + l.cargo : '', l.note].filter(Boolean).join(' • '))}</div>` : ''}
        </div>`;
    }).join('') + (hasMore ? `
      <div class="load-more-wrap">
        <button type="button" id="logs-load-more" class="btn btn-outline-primary btn-sm">
          عرض المزيد (${filtered.length - visible.length} متبقية)
        </button>
      </div>` : '');

    listEl.querySelectorAll('[data-log-vid]').forEach(el => el.addEventListener('click', () => openDetailModal(el.dataset.logVid)));
    const moreBtn = document.getElementById('logs-load-more');
    if (moreBtn) moreBtn.addEventListener('click', () => { logsLimit += LOG_PAGE_SIZE; renderLogs(); });
  }

  function renderSettings() {
    document.getElementById('cp-count-badge').textContent = `${state.checkpoints.length} نقطة`;
    document.getElementById('cloud-url').value = DongolaCloud.config.url || '';
    document.getElementById('cloud-key').value = DongolaCloud.config.anonKey || '';
    updateCloudUI();

    const listEl = document.getElementById('checkpoints-manage-list');
    listEl.innerHTML = state.checkpoints.map((cp, idx) => {
      const active = cp === state.activeCheckpoint;
      return `
        <div class="cp-item ${active ? 'active' : ''}">
          <button type="button" class="cp-item-btn" data-select-cp="${idx}">${active ? '● ' : ''}${escapeHtml(cp)}</button>
          ${state.checkpoints.length > 1 ? `<button type="button" class="link-btn" style="color:var(--error);" data-del-cp="${idx}">حذف</button>` : ''}
        </div>`;
    }).join('');

    listEl.querySelectorAll('[data-select-cp]').forEach(b => b.addEventListener('click', async () => {
      state.activeCheckpoint = state.checkpoints[Number(b.dataset.selectCp)];
      await DongolaDB.setMeta('activeCheckpoint', state.activeCheckpoint);
      updateHeader(); renderSettings();
      showToast('تم تفعيل: ' + state.activeCheckpoint);
    }));
    listEl.querySelectorAll('[data-del-cp]').forEach(b => b.addEventListener('click', async () => {
      const idx = Number(b.dataset.delCp);
      const name = state.checkpoints[idx];
      state.checkpoints.splice(idx, 1);
      if (state.activeCheckpoint === name) state.activeCheckpoint = state.checkpoints[0];
      await DongolaDB.setMeta('checkpoints', state.checkpoints);
      await DongolaDB.setMeta('activeCheckpoint', state.activeCheckpoint);
      await DongolaDB.enqueue({ table: 'checkpoints', op: 'delete', payload: { name } });
      await refreshQueueBadge();
      updateHeader(); renderSettings();
      runSync(true);
    }));
  }

  function openCheckpointModal() {
    const listEl = document.getElementById('checkpoint-modal-list');
    listEl.innerHTML = state.checkpoints.map((cp, idx) => {
      const active = cp === state.activeCheckpoint;
      return `<button type="button" data-pick-cp="${idx}" class="btn ${active ? 'btn-primary' : ''}" style="justify-content:space-between; width:100%;">
        <span>${escapeHtml(cp)}</span>${active ? '<span>✓ نشطة</span>' : ''}
      </button>`;
    }).join('');
    listEl.querySelectorAll('[data-pick-cp]').forEach(b => b.addEventListener('click', async () => {
      state.activeCheckpoint = state.checkpoints[Number(b.dataset.pickCp)];
      await DongolaDB.setMeta('activeCheckpoint', state.activeCheckpoint);
      updateHeader(); closeModal('checkpoint-modal');
      showToast('نقطة التفتيش الحالية: ' + state.activeCheckpoint);
    }));
    openModal('checkpoint-modal');
  }

  function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
  function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  function csvCell(val) { return `"${String(val == null ? '' : val).replace(/"/g, '""')}"`; }

  function exportVehiclesCSV() {
    const headers = ['رمز الولاية', 'رقم اللوحة', 'الفئة', 'النوع والموديل', 'سنة الصنع', 'اللون', 'الوقود', 'الشاسيه', 'الماكينة', 'اسم المالك', 'الهاتف', 'الرقم الوطني', 'السكن', 'المهنة', 'انتهاء الترخيص', 'الحالة', 'ملاحظات'];
    const rows = state.vehicles.map(v => [
      v.stateCode, v.plateNumber, v.plateCategory, v.makeModel, v.year, v.color, v.fuel,
      v.chassis, v.engine, v.ownerName, v.phone, v.nationalId, v.address, v.occupation,
      v.licenseExpiry, statusMeta(v.status).label, v.notes
    ].map(csvCell).join(','));
    downloadFile('\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\r\n'), `dongola-vehicles-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
    showToast('تم تصدير ملف المركبات (CSV)');
  }

  function exportLogsCSV() {
    const vMap = new Map(state.vehicles.map(v => [v.id, v]));
    const headers = ['التاريخ والوقت', 'نقطة التفتيش', 'الاتجاه', 'رمز الولاية', 'رقم اللوحة', 'اسم المالك', 'الهاتف', 'السائق الحالي', 'عدد الركاب', 'الحمولة', 'ملاحظة'];
    const rows = [...state.logs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).map(l => {
      const v = vMap.get(l.vehicleId) || {};
      return [new Date(l.timestamp).toLocaleString('ar-SD'), l.checkpoint, l.direction, v.stateCode || '', v.plateNumber || '', v.ownerName || '', v.phone || '', l.driver || 'المالك', l.passengers || '', l.cargo || '', l.note || ''].map(csvCell).join(',');
    });
    downloadFile('\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\r\n'), `dongola-passages-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
    showToast('تم تصدير سجل العبور (CSV)');
  }

  function exportJSON() {
    downloadFile(JSON.stringify(state, null, 2), `dongola-backup-${new Date().toISOString().slice(0, 10)}.json`, 'application/json;charset=utf-8;');
    showToast('تم حفظ النسخة الاحتياطية (JSON)');
  }

  function importJSON(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async ev => {
      try {
        const incoming = JSON.parse(ev.target.result);
        if (!Array.isArray(incoming.vehicles) || !Array.isArray(incoming.logs)) { showToast('صيغة الملف غير صالحة'); return; }
        const vSet = new Set(state.vehicles.map(v => v.id));
        const newV = [];
        incoming.vehicles.forEach(v => {
          if (v && v.id && !vSet.has(v.id)) {
            const norm = { ...v, updatedAt: v.updatedAt || new Date().toISOString() };
            state.vehicles.push(norm); newV.push(norm); vSet.add(v.id);
          }
        });
        const lSet = new Set(state.logs.map(l => l.id));
        const newL = [];
        incoming.logs.forEach(l => {
          if (l && l.id && !lSet.has(l.id)) {
            const norm = { ...l, updatedAt: l.updatedAt || l.timestamp || new Date().toISOString() };
            state.logs.push(norm); newL.push(norm); lSet.add(l.id);
          }
        });
        if (Array.isArray(incoming.checkpoints)) {
          incoming.checkpoints.forEach(cp => { if (cp && !state.checkpoints.includes(cp)) state.checkpoints.push(cp); });
          await DongolaDB.setMeta('checkpoints', state.checkpoints);
        }
        if (newV.length) await DongolaDB.putMany('vehicles', newV);
        if (newL.length) await DongolaDB.putMany('passages', newL);
        rebuildPassageIndexes();
        updateHeader(); renderSettings(); renderSearch();
        showToast(`تم دمج ${newV.length} مركبة و ${newL.length} عملية عبور`);
      } catch (e) { showToast('تعذر قراءة ملف JSON'); }
    };
    reader.readAsText(file);
  }

  // Event Bindings
  document.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
  document.getElementById('checkpoint-switcher-btn').addEventListener('click', openCheckpointModal);
  document.getElementById('cloud-status-btn').addEventListener('click', () => {
    if (DongolaCloud.isAuthenticated() && navigator.onLine) runSync(false);
    else switchTab('settings');
  });
  document.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', () => closeModal(el.dataset.close)));
  document.getElementById('search-input').addEventListener('input', () => {
    searchLimit = PAGE_SIZE;
    renderSearch();
    scheduleServerSearch();
  });
  document.getElementById('search-clear-btn').addEventListener('click', () => {
    const inp = document.getElementById('search-input'); inp.value = ''; searchLimit = PAGE_SIZE; renderSearch(); inp.focus();
  });
  document.querySelectorAll('.pill').forEach(btn => btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    searchLimit = PAGE_SIZE;
    document.querySelectorAll('.pill').forEach(b => b.classList.toggle('active', b.dataset.filter === currentFilter));
    renderSearch();
    scheduleServerSearch();
  }));
  document.getElementById('quick-register-from-search').addEventListener('click', () => {
    const q = document.getElementById('search-input').value.trim();
    if (q) openRegisterPrefilled(q); else { resetForm(); switchTab('register'); }
  });
  document.querySelectorAll('#f-direction-wrap .dir-btn').forEach(b => b.addEventListener('click', () => setFormDirection(b.dataset.dir)));
  document.querySelectorAll('.p-dir-btn').forEach(b => b.addEventListener('click', () => setPassageDirection(b.dataset.pdir)));
  document.getElementById('f-photo').addEventListener('change', e => handlePhotoUpload(e.target.files[0]));
  document.getElementById('f-photo-remove').addEventListener('click', () => {
    currentPhotoData = ''; document.getElementById('f-photo').value = '';
    document.getElementById('f-photo-preview').classList.add('hidden');
    document.getElementById('f-photo-remove').classList.add('hidden');
  });
  document.getElementById('form-cancel-edit-btn').addEventListener('click', () => { resetForm(); switchTab('search'); });

  document.getElementById('vehicle-form').addEventListener('submit', async e => {
    e.preventDefault();
    const plateRaw = normalizeDigits(document.getElementById('f-plate-number').value.trim());
    const stateCode = document.getElementById('f-state-code').value;
    if (!editingVehicleId) {
      const dup = state.vehicles.find(v => v.stateCode === stateCode && normalizeArabic(v.plateNumber).replace(/\s+/g, '') === normalizeArabic(plateRaw).replace(/\s+/g, ''));
      if (dup) { showToast(`اللوحة (${stateCode} ${plateRaw}) مسجلة مسبقاً باسم ${dup.ownerName}`); openDetailModal(dup.id); return; }
    }
    const now = new Date().toISOString();
    const payload = {
      stateCode, plateNumber: plateRaw,
      plateCategory: document.getElementById('f-plate-category').value,
      color: document.getElementById('f-color').value.trim(),
      makeModel: document.getElementById('f-make-model').value.trim(),
      year: document.getElementById('f-year').value.trim(),
      fuel: document.getElementById('f-fuel').value,
      licenseExpiry: document.getElementById('f-license-expiry').value,
      chassis: document.getElementById('f-chassis').value.trim().toUpperCase(),
      engine: document.getElementById('f-engine').value.trim().toUpperCase(),
      ownerName: document.getElementById('f-owner-name').value.trim(),
      phone: normalizeDigits(document.getElementById('f-phone').value.trim()),
      nationalId: normalizeDigits(document.getElementById('f-national-id').value.trim()),
      address: document.getElementById('f-address').value.trim(),
      occupation: document.getElementById('f-occupation').value.trim(),
      status: document.getElementById('f-status').value,
      notes: document.getElementById('f-notes').value.trim(),
      photo: currentPhotoData,
      updatedAt: now
    };

    if (editingVehicleId) {
      const idx = state.vehicles.findIndex(v => v.id === editingVehicleId);
      if (idx !== -1) {
        const updated = { ...state.vehicles[idx], ...payload };
        state.vehicles[idx] = updated;
        await DongolaDB.put('vehicles', updated);
        const cloudPayload = DongolaCloud.toCloudVehicle(updated);
        if (currentPhotoData && currentPhotoData.startsWith('data:image/')) cloudPayload._localPhoto = currentPhotoData;
        await DongolaDB.enqueue({ table: 'vehicles', op: 'upsert', payload: cloudPayload });
      }
      await refreshQueueBadge();
      updateHeader(); resetForm(); switchTab('search');
      showToast('تم تحديث بيانات المركبة');
      runSync(true);
    } else {
      const newId = 'v-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
      const created = { id: newId, ...payload, photoUrl: '', createdAt: now };
      state.vehicles.unshift(created);
      await DongolaDB.put('vehicles', created);
      const cloudPayload = DongolaCloud.toCloudVehicle(created);
      if (currentPhotoData && currentPhotoData.startsWith('data:image/')) cloudPayload._localPhoto = currentPhotoData;
      await DongolaDB.enqueue({ table: 'vehicles', op: 'upsert', payload: cloudPayload });

      if (document.getElementById('f-log-now').checked) {
        const newLog = {
          id: 'l-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
          vehicleId: newId, checkpoint: state.activeCheckpoint,
          direction: formDirection, driver: '', passengers: 1, cargo: '',
          note: 'تم تسجيل المركبة والعبور الأول', timestamp: now, updatedAt: now
        };
        state.logs.unshift(newLog);
        await DongolaDB.put('passages', newLog);
        await DongolaDB.enqueue({ table: 'passages', op: 'upsert', payload: DongolaCloud.toCloudPassage(newLog) });
      }
      rebuildPassageIndexes();
      await refreshQueueBadge();
      updateHeader(); resetForm();
      document.getElementById('search-input').value = plateRaw;
      switchTab('search');
      showToast(DongolaCloud.isAuthenticated() && navigator.onLine ? 'تم التسجيل وإرساله للسحابة' : 'تم حفظ العربة محلياً بنجاح');
      runSync(true);
    }
  });

  document.getElementById('passage-form').addEventListener('submit', async e => {
    e.preventDefault();
    const vehicleId = document.getElementById('p-vehicle-id').value;
    const checkpoint = document.getElementById('p-checkpoint').value;
    state.activeCheckpoint = checkpoint;
    await DongolaDB.setMeta('activeCheckpoint', checkpoint);
    const now = new Date().toISOString();
    const newLog = {
      id: 'l-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      vehicleId, checkpoint, direction: passageDirection,
      driver: document.getElementById('p-driver').value.trim(),
      passengers: Number(document.getElementById('p-passengers').value) || 1,
      cargo: document.getElementById('p-cargo').value.trim(),
      note: document.getElementById('p-note').value.trim(),
      timestamp: now, updatedAt: now
    };
    state.logs.unshift(newLog);
    await DongolaDB.put('passages', newLog);
    await DongolaDB.enqueue({ table: 'passages', op: 'upsert', payload: DongolaCloud.toCloudPassage(newLog) });
    rebuildPassageIndexes();
    await refreshQueueBadge();
    updateHeader(); closeModal('passage-modal');
    if (currentTab === 'search') renderSearch();
    if (currentTab === 'logs') renderLogs();
    showToast('تم تسجيل العبور في ' + checkpoint);
    runSync(true);
  });

  // Cloud Settings Bindings
  document.getElementById('cloud-config-form').addEventListener('submit', async e => {
    e.preventDefault();
    const url = document.getElementById('cloud-url').value.trim();
    const key = document.getElementById('cloud-key').value.trim();
    await DongolaCloud.saveConfig(url, key);
    updateCloudUI();
    showToast(DongolaCloud.isConfigured() ? 'تم حفظ إعدادات Supabase' : 'تم مسح إعدادات السحابة والعودة للوضع المحلي');
  });

  document.getElementById('cloud-test-btn').addEventListener('click', async () => {
    const url = document.getElementById('cloud-url').value.trim();
    const key = document.getElementById('cloud-key').value.trim();
    await DongolaCloud.saveConfig(url, key);
    const res = await DongolaCloud.testConnection();
    updateCloudUI();
    showToast(res.message);
  });

  document.getElementById('cloud-login-form').addEventListener('submit', async e => {
    e.preventDefault();
    const email = document.getElementById('cloud-email').value.trim();
    const password = document.getElementById('cloud-password').value;
    try {
      await DongolaCloud.signIn(email, password);
      document.getElementById('cloud-password').value = '';
      updateCloudUI();
      showToast('تم تسجيل الدخول بنجاح — جارٍ المزامنة');
      await runSync(false);
    } catch (err) {
      showToast('فشل الدخول: ' + (err.message || 'تحقق من البريد وكلمة المرور'));
    }
  });

  document.getElementById('cloud-logout-btn').addEventListener('click', async () => {
    await DongolaCloud.signOut();
    cloudVehicleTotal = null;
    updateHeader();
    showToast('تم تسجيل الخروج من السحابة');
  });

  document.getElementById('cloud-sync-now-btn').addEventListener('click', () => runSync(false));

  document.getElementById('cloud-upload-all-btn').addEventListener('click', async () => {
    if (!confirm(`سيتم رفع ${state.vehicles.length} مركبة و${state.logs.length} عملية عبور محلية إلى السحابة. متابعة؟`)) return;
    await DongolaCloud.queueFullUpload(state.vehicles, state.logs, state.checkpoints);
    await refreshQueueBadge();
    await runSync(false);
  });

  document.getElementById('log-filter-checkpoint').addEventListener('change', () => { logsLimit = LOG_PAGE_SIZE; renderLogs(); });
  document.getElementById('log-filter-direction').addEventListener('change', () => { logsLimit = LOG_PAGE_SIZE; renderLogs(); });
  document.getElementById('export-logs-csv-quick').addEventListener('click', exportLogsCSV);
  document.getElementById('export-vehicles-csv-btn').addEventListener('click', exportVehiclesCSV);
  document.getElementById('export-logs-csv-btn').addEventListener('click', exportLogsCSV);
  document.getElementById('export-json-btn').addEventListener('click', exportJSON);
  document.getElementById('import-json-input').addEventListener('change', e => { importJSON(e.target.files[0]); e.target.value = ''; });

  document.getElementById('add-checkpoint-form').addEventListener('submit', async e => {
    e.preventDefault();
    const inp = document.getElementById('new-cp-name');
    const name = inp.value.trim();
    if (!name) return;
    if (state.checkpoints.includes(name)) { showToast('نقطة التفتيش موجودة مسبقاً'); return; }
    state.checkpoints.push(name); inp.value = '';
    await DongolaDB.setMeta('checkpoints', state.checkpoints);
    await DongolaDB.enqueue({ table: 'checkpoints', op: 'upsert', payload: { name } });
    await refreshQueueBadge();
    renderSettings();
    showToast('تمت إضافة نقطة التفتيش');
    runSync(true);
  });

  document.getElementById('restore-demo-btn').addEventListener('click', async () => {
    if (confirm('سيتم استبدال البيانات المحلية بالبيانات التجريبية لمدينة دنقلا. هل تود المتابعة؟')) {
      const seed = createSeedData();
      await DongolaDB.clear('vehicles');
      await DongolaDB.clear('passages');
      await DongolaDB.putMany('vehicles', seed.vehicles);
      await DongolaDB.putMany('passages', seed.logs);
      await DongolaDB.setMeta('checkpoints', seed.checkpoints);
      await DongolaDB.setMeta('activeCheckpoint', seed.activeCheckpoint);
      await reloadFromIDB();
      updateHeader(); renderSettings(); renderSearch();
      showToast('تمت استعادة البيانات التجريبية');
    }
  });

  document.getElementById('wipe-all-btn').addEventListener('click', async () => {
    if (confirm('هل أنت متأكد من مسح جميع المركبات وسجلات العبور المحلية للبدء بسجل فارغ؟')) {
      await DongolaDB.clear('vehicles');
      await DongolaDB.clear('passages');
      await DongolaDB.clear('syncQueue');
      await reloadFromIDB();
      updateHeader(); renderSettings(); renderSearch();
      showToast('تم تفريغ السجل المحلي بالكامل');
    }
  });

  // Connectivity events & periodic sync
  window.addEventListener('online', () => { updateCloudUI(); runSync(true); });
  window.addEventListener('offline', () => updateCloudUI());
  setInterval(() => {
    if (DongolaCloud.isAuthenticated() && navigator.onLine && !document.hidden) {
      runSync(true);
    }
  }, 60000);

  // PWA Install Prompt
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredInstallPrompt = e;
    document.getElementById('install-banner').classList.remove('hidden');
  });
  document.getElementById('install-btn').addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    document.getElementById('install-banner').classList.add('hidden');
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Boot
  async function boot() {
    await DongolaDB.init();
    await DongolaDB.migrateLegacyLocalStorage();
    await DongolaCloud.init();

    const initialized = await DongolaDB.getMeta('initialized', false);
    const vCount = await DongolaDB.count('vehicles');
    if (!initialized && vCount === 0) {
      const seed = createSeedData();
      await DongolaDB.putMany('vehicles', seed.vehicles);
      await DongolaDB.putMany('passages', seed.logs);
      await DongolaDB.setMeta('checkpoints', seed.checkpoints);
      await DongolaDB.setMeta('activeCheckpoint', seed.activeCheckpoint);
      await DongolaDB.setMeta('initialized', true);
    } else if (!initialized) {
      await DongolaDB.setMeta('initialized', true);
    }

    await reloadFromIDB();
    updateHeader();
    renderSearch();
    if (DongolaCloud.isAuthenticated() && navigator.onLine) {
      runSync(true);
    }
  }

  boot();
})();
