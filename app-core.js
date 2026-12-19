/* ==========================================================================
   تاج النت (TajNet) — ملف النواة الموحد (Core, Auth, UI Shell, Accounting & Notifications)
   ملاحظة: قم بتسمية هذا الملف app-core.js عند رفعه للموقع (استبدل النسخة السابقة)
   ========================================================================== */

import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyB8mzNKQvCW2hQJF9yIEE5D1vxYoEQPlq4",
  authDomain: "tagnet-1ebb0.firebaseapp.com",
  projectId: "tagnet-1ebb0",
  storageBucket: "tagnet-1ebb0.firebasestorage.app",
  messagingSenderId: "402830091232",
  appId: "1:402830091232:web:bbe5394218216de57e0185"
};

export const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getFirestore(app);

export {
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp
};

/* ---------- الثوابت ومفاتيح التخزين ---------- */
export const SESSION_KEY = "tajnet_session";
export const USER_KEY = "tajnet_user";
export const LOCAL_QUEUE_KEY = "tajnet_sync_queue";
export const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export const ROLE_LABELS = {
  admin: "مدير النظام",
  supervisor: "مشرف",
  staff: "موظف مبيعات"
};

export const NAV_ITEMS = [
  { key: "dashboard",    href: "dashboard.html",    icon: "📊", label: "لوحة التحكم" },
  { key: "sims",         href: "sims.html",         icon: "📱", label: "شرائح الإنترنت" },
  { key: "devices",      href: "devices.html",      icon: "📶", label: "الروترات والمقويات" },
  { key: "pos",          href: "pos.html",          icon: "🧾", label: "نقطة البيع والفواتير" },
  { key: "returns",      href: "returns.html",      icon: "↩️", label: "المرتجعات والضمان" },
  { key: "ledgers",      href: "ledgers.html",      icon: "📒", label: "العملاء والموردين" },
  { key: "expenses",     href: "expenses.html",     icon: "💰", label: "المصروفات والأرباح" },
  { key: "treasury",     href: "treasury.html",     icon: "🏦", label: "الخزينة والشبكة" },
  { key: "reports",      href: "reports.html",      icon: "📈", label: "التقارير المحاسبية" },
  { key: "activity-log", href: "activity-log.html", icon: "🕒", label: "السجل" },
  { key: "users",        href: "users.html",        icon: "👥", label: "المستخدمين والصلاحيات" }
];

/* ---------- رمز الريال السعودي SVG الموحد ---------- */
export const SAR_SVG = `
  <svg class="sar-symbol" viewBox="0 0 1124.14 1256.39" fill="currentColor" aria-label="ريال سعودي" role="img">
    <path d="M699.62,1113.02h0c-20.06,44.48-33.32,92.75-38.4,143.37l424.51-90.24c20.06-44.47,33.31-92.75,38.4-143.37l-424.51,90.24Z"/>
    <path d="M1085.73,895.8c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.33v-135.2l292.27-62.11c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.27V66.13c-50.67,28.45-95.67,66.32-132.25,110.99v403.35l-132.25,28.11V0c-50.67,28.44-95.67,66.32-132.25,110.99v525.69l-295.91,62.88c-20.06,44.47-33.33,92.75-38.42,143.37l334.33-71.05v170.26l-358.3,76.14c-20.06,44.47-33.32,92.75-38.4,143.37l375.04-79.7c30.53-6.35,56.77-24.4,73.83-49.24l68.78-101.97v-.02c7.14-10.55,11.3-23.27,11.3-36.97v-149.98l132.25-28.11v270.4l424.53-90.28Z"/>
  </svg>
`;

/* ---------- دوال التنسيق والتنظيف والأمان ---------- */
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function toEnglishDigits(value) {
  return String(value ?? "")
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)));
}

export function normalizeInputDigits(inputEl) {
  if (!inputEl) return;
  const converted = toEnglishDigits(inputEl.value);
  if (inputEl.value !== converted) {
    const pos = inputEl.selectionStart;
    inputEl.value = converted;
    if (typeof pos === "number" && inputEl.setSelectionRange) {
      try { inputEl.setSelectionRange(pos, pos); } catch (_) {}
    }
  }
}

export function normalizeArabicName(name) {
  return toEnglishDigits(name || "")
    .replace(/[أإآا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[\u064B-\u065F]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function cleanSerial(raw) {
  return toEnglishDigits(raw || "").replace(/[^0-9A-Za-z]/g, "").trim();
}

export function cleanPhone(raw) {
  return toEnglishDigits(raw || "").replace(/\s+/g, "").trim();
}

export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function cleanStr(val, fallback = "") {
  if (typeof val === "string" || typeof val === "number") {
    const s = toEnglishDigits(String(val)).trim();
    if (!s || s === "[object Object]") return fallback;
    return s;
  }
  if (val && typeof val === "object") {
    const cand = val.name || val.username || val.userName || val.fullName || val.title || "";
    if (typeof cand === "string" || typeof cand === "number") {
      const s = toEnglishDigits(String(cand)).trim();
      if (s) return s;
    }
  }
  return fallback;
}

export function toNumber(val, fallback = 0) {
  const n = Number(toEnglishDigits(val ?? ""));
  return Number.isFinite(n) ? n : fallback;
}

export function fmtNum(val, maxDec = 2) {
  const n = toNumber(val, 0);
  return toEnglishDigits(n.toLocaleString("en-US", { maximumFractionDigits: maxDec }));
}

export function fmtSAR(val, maxDec = 2) {
  return `<span class="amount-with-sar">${fmtNum(val, maxDec)}${SAR_SVG}</span>`;
}

export function getTodayISO() {
  const now = new Date();
  const y = String(now.getFullYear()).padStart(4, "0");
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseFlexibleDateMs(rawVal) {
  if (!rawVal) return 0;
  if (typeof rawVal === "number" && rawVal > 0) return rawVal;
  if (typeof rawVal.toMillis === "function") return rawVal.toMillis();
  if (typeof rawVal.seconds === "number") return rawVal.seconds * 1000;
  const clean = toEnglishDigits(String(rawVal)).trim();
  if (!clean) return 0;

  const dmy = clean.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    const dt = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]), 12, 0, 0, 0);
    if (!Number.isNaN(dt.getTime())) return dt.getTime();
  }

  const parsed = Date.parse(clean);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function extractRecordMs(rec) {
  if (!rec) return 0;
  if (typeof rec.timestampMs === "number" && rec.timestampMs > 0) return rec.timestampMs;
  if (typeof rec.createdAtMs === "number" && rec.createdAtMs > 0) return rec.createdAtMs;
  if (rec.createdAt && typeof rec.createdAt.seconds === "number") return rec.createdAt.seconds * 1000;
  if (typeof rec.createdAt === "number" && rec.createdAt > 0) return rec.createdAt;
  for (const field of [rec.date, rec.returnDate, rec.supplyDate, rec.paymentDate, rec.createdAt]) {
    const ms = parseFlexibleDateMs(field);
    if (ms > 0) return ms;
  }
  return 0;
}

export function formatDateISO(ms, fallback = "-") {
  if (!ms) return fallback ? toEnglishDigits(fallback) : "-";
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return fallback ? toEnglishDigits(fallback) : "-";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function formatDateTime(ms) {
  if (!ms) return "-";
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return "-";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/* ---------- تشفير كلمات المرور مع توافق رجعي ---------- */
export async function hashPassword(plainText) {
  const str = String(plainText ?? "");
  if (!str) return "";
  try {
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode("tajnet_v1::" + str);
      const hashBuf = await window.crypto.subtle.digest("SHA-256", data);
      const hex = Array.from(new Uint8Array(hashBuf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      return `sha256:${hex}`;
    }
  } catch (_) {}
  return str;
}

export async function verifyPassword(inputPlain, storedValue) {
  const stored = String(storedValue ?? "");
  if (!stored) return false;
  if (stored.startsWith("sha256:")) {
    const hashed = await hashPassword(inputPlain);
    return hashed === stored;
  }
  return String(inputPlain ?? "") === stored;
}

/* ---------- إدارة الجلسة والصلاحيات (نظام حسابات الموقع) ---------- */
export function getActiveUser() {
  try {
    const rawSession = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    if (rawSession) {
      const parsed = JSON.parse(rawSession);
      if (parsed && parsed.expiresAt && Date.now() > parsed.expiresAt) {
        clearSession();
        return null;
      }
      const userObj = parsed?.user || (parsed?.username || parsed?.name ? parsed : null);
      if (userObj) {
        sessionStorage.setItem(USER_KEY, JSON.stringify(userObj));
        return userObj;
      }
    }
    const rawUser = sessionStorage.getItem(USER_KEY);
    if (rawUser) return JSON.parse(rawUser);
  } catch (_) {}
  return null;
}

export function saveSession(userObj, remember = true) {
  const payload = {
    user: userObj,
    createdAt: Date.now(),
    expiresAt: remember ? Date.now() + THIRTY_DAYS_MS : Date.now() + 24 * 60 * 60 * 1000
  };
  sessionStorage.setItem(USER_KEY, JSON.stringify(userObj));
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
  if (remember) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function isAdmin(user = null) {
  const u = user || getActiveUser();
  if (!u) return false;
  const role = String(u.role || "").trim().toLowerCase();
  const uname = String(u.username || "").trim().toLowerCase();
  return role === "admin" || role.includes("مدير") || uname === "admin";
}

export function hasPermission(permKey, user = null) {
  const u = user || getActiveUser();
  if (!u) return false;
  if (permKey === "dashboard") return true;
  if (isAdmin(u)) return true;
  return Array.isArray(u.permissions) && u.permissions.includes(permKey);
}

export function canEdit(user = null) {
  return isAdmin(user) || hasPermission("can_edit", user);
}

export function canDelete(user = null) {
  return isAdmin(user) || hasPermission("can_delete", user);
}

export function getRoleLabel(role) {
  return ROLE_LABELS[role] || (String(role || "").includes("admin") ? "مدير النظام" : "موظف مبيعات");
}

/* ---------- حقن القائمة الجانبية الموحدة وحارس الصلاحيات ---------- */
export function initAppShell({ pageKey, onLogout } = {}) {
  const user = getActiveUser();
  if (!user) {
    window.location.replace("index.html");
    return null;
  }

  if (pageKey && !hasPermission(pageKey, user)) {
    alert("ليس لديك صلاحية للوصول إلى هذه الصفحة.");
    window.location.replace("dashboard.html");
    return null;
  }

  let overlay = document.getElementById("overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "overlay";
    overlay.className = "overlay";
    document.body.prepend(overlay);
  }

  let sidebar = document.getElementById("sidebar") || document.querySelector("aside.sidebar");
  if (!sidebar) {
    sidebar = document.createElement("aside");
    sidebar.id = "sidebar";
    sidebar.className = "sidebar";
    document.body.insertBefore(sidebar, overlay.nextSibling);
  } else {
    sidebar.id = "sidebar";
    sidebar.className = "sidebar";
  }

  const visibleNav = NAV_ITEMS.filter((item) => hasPermission(item.key, user));
  const navHtml = visibleNav
    .map((item) => {
      const activeCls = item.key === pageKey ? " active" : "";
      return `<li><a href="${item.href}" class="nav-link${activeCls}">${item.icon} ${item.label}</a></li>`;
    })
    .join("");

  const displayName = escapeHtml(cleanStr(user.name || user.username, "مستخدم النظام"));
  const displayRole = escapeHtml(getRoleLabel(user.role));

  sidebar.innerHTML = `
    <div>
      <div class="brand">
        <div class="brand-badge">📡</div>
        <div>
          <h1>تاج النت</h1>
          <span>إدارة المحل والمخزون</span>
        </div>
      </div>
      <ul class="nav-list">${navHtml}</ul>
    </div>
    <div class="sidebar-footer">
      <div class="user-card">
        <strong id="userName">${displayName}</strong>
        <small id="userRole">${displayRole}</small>
      </div>
      <button type="button" id="logoutBtn" class="logout-btn">تسجيل الخروج</button>
    </div>
  `;

  const closeDrawer = () => {
    sidebar.classList.remove("open");
    overlay.classList.remove("show");
  };

  overlay.addEventListener("click", closeDrawer);

  const menuToggle = document.getElementById("menuToggle");
  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      sidebar.classList.toggle("open");
      overlay.classList.toggle("show");
    });
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      if (typeof onLogout === "function") {
        try { await onLogout(user); } catch (_) {}
      }
      clearSession();
      window.location.replace("index.html");
    });
  }

  if (!document.getElementById("toast")) {
    const t = document.createElement("div");
    t.id = "toast";
    t.className = "toast";
    document.body.appendChild(t);
  }

  // التحقق في الخلفية من أن الحساب لا يزال نشطاً ومزامنة الصلاحيات
  if (navigator.onLine && user.id && user.id !== "default-admin") {
    getDoc(doc(db, "users", String(user.id)))
      .then((snap) => {
        if (!snap.exists()) {
          clearSession();
          alert("لم يعد هذا الحساب موجوداً. سيتم تسجيل الخروج.");
          window.location.replace("index.html");
          return;
        }
        const live = snap.data();
        if ((live.status || "active") !== "active") {
          clearSession();
          alert("تم إيقاف هذا الحساب من قبل إدارة النظام.");
          window.location.replace("index.html");
          return;
        }
        const syncedUser = {
          ...user,
          name: live.name || user.name,
          role: live.role || user.role,
          permissions: Array.isArray(live.permissions) ? live.permissions : (user.permissions || []),
          status: live.status || "active",
          hidden: live.hidden === true
        };
        const remember = Boolean(localStorage.getItem(SESSION_KEY));
        saveSession(syncedUser, remember);
        if (pageKey && !hasPermission(pageKey, syncedUser)) {
          alert("تم تعديل صلاحياتك ولم يعد لديك صلاحية الوصول إلى هذه الصفحة.");
          window.location.replace("dashboard.html");
        }
      })
      .catch(() => {});
  }

  return user;
}

/* ---------- التنبيهات والرسائل العائمة ---------- */
export function showToast(msg, type = "ok") {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = toEnglishDigits(msg);
  el.className = `toast show ${type === "err" || type === true ? "err" : "ok"}`;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => {
    el.className = "toast";
  }, 3200);
}

export function showAlert(boxId, message, type = "success") {
  const box = document.getElementById(boxId);
  if (!box) return;
  box.textContent = toEnglishDigits(message);
  let cls = "alert-success";
  if (type === "error" || type === true) cls = "alert-error";
  else if (type === "warning") cls = "alert-warning";
  else if (type === "info") cls = "alert-info";
  box.className = `alert-box ${cls}`;
  box.style.display = "block";
}

export function hideAlert(boxId) {
  const box = document.getElementById(boxId);
  if (!box) return;
  box.style.display = "none";
  box.textContent = "";
}

/* ---------- طابور المزامنة الموحد ---------- */
export function updateSyncBadge(elId = "syncStatus") {
  const badge = document.getElementById(elId);
  if (!badge) return;
  let qLen = 0;
  try {
    const q = JSON.parse(localStorage.getItem(LOCAL_QUEUE_KEY) || "[]");
    qLen = Array.isArray(q) ? q.length : 0;
  } catch (_) {}

  if (!navigator.onLine) {
    badge.textContent = `غير متصل (${qLen})`;
    badge.className = "sync-badge offline";
  } else if (qLen > 0) {
    badge.textContent = `جاري المزامنة (${qLen})`;
    badge.className = "sync-badge syncing";
  } else {
    badge.textContent = "متصل";
    badge.className = "sync-badge";
  }
}

export function queueSyncOp({ op, col, id, data = null }) {
  if (!op || !col || !id) return;
  try {
    const q = JSON.parse(localStorage.getItem(LOCAL_QUEUE_KEY) || "[]");
    const list = Array.isArray(q) ? q : [];
    list.push({ op, col, id: String(id), data, queuedAt: Date.now() });
    localStorage.setItem(LOCAL_QUEUE_KEY, JSON.stringify(list));
  } catch (_) {}
  updateSyncBadge();
}

export async function flushSyncQueue() {
  updateSyncBadge();
  if (!navigator.onLine) return;
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_QUEUE_KEY) || "[]");
    const q = Array.isArray(raw) ? raw : [];
    if (!q.length) return;
    const remaining = [];
    for (const item of q) {
      if (!item || !item.op || !item.col || !item.id) continue;
      try {
        if (item.op === "set") {
          await setDoc(doc(db, item.col, String(item.id)), item.data, { merge: true });
        } else if (item.op === "delete") {
          await deleteDoc(doc(db, item.col, String(item.id)));
        }
      } catch (_) {
        remaining.push(item);
      }
    }
    localStorage.setItem(LOCAL_QUEUE_KEY, JSON.stringify(remaining));
  } catch (_) {}
  updateSyncBadge();
}

/* ---------- دوال Firestore وحالة الشرائح المشتركة ---------- */
export async function safeGetCollection(name) {
  try {
    const snap = await getDocs(collection(db, name));
    const list = [];
    snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
    return list;
  } catch (_) {
    return [];
  }
}

export function getSimStateKind(item, returnsList = []) {
  const ser = cleanSerial(item?.serial ?? item?.id ?? "");
  const rawStatus = String(item?.status || "").trim().toLowerCase();

  if (
    ["damaged", "تالف", "تالفة", "returned", "return", "مرتجع", "مرتجعة"].includes(rawStatus) ||
    item?.condition === "damaged"
  ) {
    return "damaged";
  }

  const isReplacement =
    Boolean(item?.assignedForReturnOf) ||
    ["compensated", "replacement", "compensated_replacement", "مصروفة كتعويض", "تعويض"].includes(rawStatus) ||
    (ser && Array.isArray(returnsList) && returnsList.some((r) => cleanSerial(r?.replacementSerial || "") === ser));

  if (isReplacement) return "replaced";

  if (["sold", "مباع", "مباعة", "تم بيعها"].includes(rawStatus)) {
    return "sold";
  }

  return "available";
}

/* ---------- التصنيف المحاسبي لطرق الدفع والحركات ---------- */
export function normalizeAccount(val) {
  const s = cleanStr(val, "").toLowerCase();
  if (s.includes("عهد") || s.includes("custody")) {
    return "custody";
  }
  if (
    s.includes("شبكة") ||
    s.includes("بنك") ||
    s.includes("تحويل") ||
    s.includes("مدى") ||
    s.includes("bank") ||
    s.includes("network") ||
    s.includes("transfer") ||
    s.includes("card")
  ) {
    return "network";
  }
  return "cash";
}

export function isCashMethod(val) {
  return normalizeAccount(val) === "cash";
}

export function accLabel(acc) {
  if (acc === "custody") return "العهد";
  return acc === "network" ? "الشبكة" : "الكاش";
}

export function normalizeHandoverStatus(val) {
  const s = cleanStr(val, "pending").toLowerCase();
  if (s === "approved" || s === "معتمد" || s === "مؤكد" || s === "confirmed") return "approved";
  if (s === "rejected" || s === "مرفوض") return "rejected";
  return "pending";
}

export function isSupplierDeductionPayment(p) {
  if (!p) return false;
  const method = String(p.paymentMethod || p.method || "").toLowerCase();
  const entryType = String(p.entryType || p.refType || "").toLowerCase();
  return (
    method === "deduction" ||
    entryType.includes("deduction") ||
    String(p.id || "").startsWith("ded_ret_")
  );
}

export function isCustomerRefundPayment(p) {
  if (!p) return false;
  const party = String(p.partyType || p.accountType || "").toLowerCase();
  const method = String(p.paymentMethod || p.method || "").toLowerCase();
  const entryType = String(p.entryType || p.refType || "").toLowerCase();
  return (
    party.includes("customer") ||
    party.includes("عميل") ||
    method === "refund" ||
    entryType.includes("refund") ||
    String(p.id || "").startsWith("ref_ret_")
  );
}

export function isActualSupplierSettlement(p) {
  if (!p || p.deleted) return false;
  if (isSupplierDeductionPayment(p)) return false;
  if (isCustomerRefundPayment(p)) return false;
  const party = String(p.partyType || p.accountType || "supplier").toLowerCase();
  if (party.includes("customer") || party.includes("عميل")) return false;
  return toNumber(p.amount, 0) > 0;
}

/* ---------- الدورة المحاسبية (من يوم 5 إلى يوم 5) ---------- */
export function getAccountingCycle(d = new Date()) {
  const y = d.getFullYear();
  const m = d.getMonth();
  const day = d.getDate();
  const start = day >= 5 ? new Date(y, m, 5, 0, 0, 0, 0) : new Date(y, m - 1, 5, 0, 0, 0, 0);
  const end = day >= 5 ? new Date(y, m + 1, 5, 0, 0, 0, 0) : new Date(y, m, 5, 0, 0, 0, 0);
  return {
    start,
    end,
    label: `الدورة: ${formatDateISO(start.getTime())} ← ${formatDateISO(end.getTime())}`
  };
}

/* ---------- المحرك المحاسبي الموحد لأرصدة الكاش والشبكة والعهد ---------- */
export function computeTreasurySummary({
  invoices = [],
  expenses = [],
  ledgerPayments = [],
  supplierPayments = [],
  returnsList = [],
  treasuryTx = []
} = {}) {
  const entries = [];
  const custodyEntries = [];
  const pendingHandovers = [];
  let pendingHandoverCount = 0;
  let pendingHandoverSum = 0;

  let custodyIn = 0;
  let custodyOut = 0;
  let custodyProfitTransferred = 0;

  const resolveActor = (obj) =>
    cleanStr(
      obj?.createdBy ||
      obj?.createdByName ||
      obj?.actorName ||
      obj?.username ||
      obj?.userName ||
      obj?.user ||
      obj?.addedBy,
      "مستخدم النظام"
    );

  // 1. فواتير المبيعات (وارد)
  invoices.forEach((inv) => {
    if (!inv || inv.status === "cancelled" || inv.deleted) return;
    const amt = toNumber(inv.paid ?? inv.paidAmount ?? inv.total ?? inv.amount, 0);
    if (amt <= 0) return;
    const invNum = cleanStr(inv.invoiceNumber, "") || cleanStr(inv.id, "").slice(0, 6);
    const acc = normalizeAccount(inv.paymentMethod || inv.method || inv.account);
    entries.push({
      deletable: false,
      source: "invoice",
      dateMs: extractRecordMs(inv),
      kind: "فاتورة مبيعات",
      account: acc === "custody" ? "cash" : acc,
      inAmt: amt,
      outAmt: 0,
      status: "approved",
      note: invNum ? `فاتورة رقم ${invNum}${inv.customerName ? ` (${cleanStr(inv.customerName)})` : ""}` : "فاتورة مبيعات",
      by: resolveActor(inv)
    });
  });

  // 2. المصروفات (منصرف)
  expenses.forEach((exp) => {
    if (!exp || exp.deleted) return;
    const amt = toNumber(exp.amount ?? exp.total, 0);
    if (amt <= 0) return;
    const acc = normalizeAccount(exp.method || exp.paymentMethod || exp.account);
    entries.push({
      deletable: false,
      source: "expense",
      dateMs: extractRecordMs(exp),
      kind: "مصروف",
      account: acc === "custody" ? "cash" : acc,
      inAmt: 0,
      outAmt: amt,
      status: "approved",
      note: cleanStr(exp.title || exp.note, "مصروف تشغيلي"),
      by: resolveActor(exp)
    });
  });

  // 3. دفعات سداد الموردين الفعلية (الكاش / الشبكة / العهد)
  const seenPayIds = new Set();
  [...ledgerPayments, ...supplierPayments].forEach((pay) => {
    if (!pay || seenPayIds.has(pay.id)) return;
    if (!isActualSupplierSettlement(pay)) return;
    seenPayIds.add(pay.id);
    const amt = toNumber(pay.amount, 0);
    const acc = normalizeAccount(pay.paymentMethod || pay.method || pay.account);
    const supName = cleanStr(pay.accountName || pay.supplierName, "");
    const noteBase = cleanStr(pay.note, "");
    const noteText = supName
      ? `سداد مورد: ${supName}${noteBase ? ` — ${noteBase}` : ""}`
      : (noteBase || "سداد مورد");
    const dateMs = extractRecordMs(pay);
    const by = resolveActor(pay);

    if (acc === "custody") {
      custodyOut += amt;
      custodyEntries.push({
        deletable: false,
        source: "supplier_payment",
        dateMs,
        kind: "سداد من العهد",
        inAmt: 0,
        outAmt: amt,
        status: "approved",
        note: noteText,
        by
      });
    } else {
      entries.push({
        deletable: false,
        source: "supplier_payment",
        dateMs,
        kind: "سداد مورد",
        account: acc,
        inAmt: 0,
        outAmt: amt,
        status: "approved",
        note: noteText,
        by
      });
    }
  });

  // 4. الاسترداد المالي للعملاء من المرتجعات
  const refundedReturnIds = new Set();
  returnsList.forEach((ret) => {
    if (!ret || ret.deleted) return;
    const amt = toNumber(ret.customerRefund ?? ret.refundAmount, 0);
    if (amt <= 0) return;
    if (ret.id) refundedReturnIds.add(String(ret.id));
    const acc = normalizeAccount(ret.refundMethod || ret.paymentMethod || "cash");
    entries.push({
      deletable: false,
      source: "return_refund",
      dateMs: extractRecordMs(ret),
      kind: "استرداد مرتجع",
      account: acc === "custody" ? "cash" : acc,
      inAmt: 0,
      outAmt: amt,
      status: "approved",
      note: `استرداد عميل (${cleanStr(ret.customerName, "عميل")}) — شريحة ${cleanStr(ret.serial, "-")}`,
      by: resolveActor(ret)
    });
  });

  ledgerPayments.forEach((p) => {
    if (!p || p.deleted || !isCustomerRefundPayment(p)) return;
    if (p.returnId && refundedReturnIds.has(String(p.returnId))) return;
    const amt = toNumber(p.amount, 0);
    if (amt <= 0) return;
    const acc = normalizeAccount(p.refundMethod || p.account || "cash");
    entries.push({
      deletable: false,
      source: "return_refund",
      dateMs: extractRecordMs(p),
      kind: "استرداد مرتجع",
      account: acc === "custody" ? "cash" : acc,
      inAmt: 0,
      outAmt: amt,
      status: "approved",
      note: cleanStr(p.note, "استرداد مرتجع لعميل"),
      by: resolveActor(p)
    });
  });

  // 5. حركات الخزينة اليدوية (إيداع / سحب / تحويل داخلي / عهدة / ترحيل للأرباح)
  treasuryTx.forEach((tx) => {
    if (!tx || tx.deleted) return;
    const amt = toNumber(tx.amount, 0);
    if (amt <= 0) return;
    const dateMs = extractRecordMs(tx);
    const by = resolveActor(tx);
    const rawNote = cleanStr(tx.note, "");

    if (tx.type === "transfer") {
      const fromAcc = normalizeAccount(tx.fromAccount) === "network" ? "network" : "cash";
      const toAcc = normalizeAccount(tx.toAccount) === "network" ? "network" : "cash";
      const baseNote = rawNote || `تحويل من ${accLabel(fromAcc)} إلى ${accLabel(toAcc)}`;
      entries.push({
        docId: tx.id,
        deletable: true,
        source: "treasury",
        dateMs,
        kind: "تحويل صادر",
        account: fromAcc,
        inAmt: 0,
        outAmt: amt,
        status: "approved",
        note: baseNote,
        by
      });
      entries.push({
        docId: tx.id,
        deletable: true,
        source: "treasury",
        dateMs,
        kind: "تحويل وارد",
        account: toAcc,
        inAmt: amt,
        outAmt: 0,
        status: "approved",
        note: baseNote,
        by
      });
    } else if (tx.type === "handover") {
      const acc = normalizeAccount(tx.account) === "network" ? "network" : "cash";
      const st = normalizeHandoverStatus(tx.approvalStatus ?? tx.status);
      if (st === "pending") {
        pendingHandoverCount += 1;
        pendingHandoverSum += amt;
        pendingHandovers.push({
          docId: tx.id,
          account: acc,
          amount: amt,
          note: rawNote || `عهدة (${accLabel(acc)})`,
          by,
          dateMs
        });
      }
      const affectsBalance = st !== "rejected";
      entries.push({
        docId: tx.id,
        deletable: true,
        isHandover: true,
        source: "treasury",
        dateMs,
        kind: "عهدة",
        account: acc,
        inAmt: 0,
        outAmt: affectsBalance ? amt : 0,
        displayAmt: amt,
        status: st,
        note: rawNote || `عهدة (${accLabel(acc)})`,
        by
      });

      if (st === "approved") {
        custodyIn += amt;
        custodyEntries.push({
          docId: tx.id,
          deletable: false,
          source: "handover",
          dateMs,
          kind: "عهدة (وارد)",
          inAmt: amt,
          outAmt: 0,
          status: st,
          note: rawNote || `استلام عهدة من ${accLabel(acc)}`,
          by
        });
      }
    } else if (tx.type === "custody_to_profit") {
      custodyOut += amt;
      custodyProfitTransferred += amt;
      custodyEntries.push({
        docId: tx.id,
        deletable: true,
        source: "custody_to_profit",
        dateMs,
        kind: "ترحيل للأرباح",
        inAmt: 0,
        outAmt: amt,
        status: "approved",
        note: rawNote || "ترحيل المتبقي من العهد إلى حساب الأرباح",
        by
      });
    } else {
      const acc = normalizeAccount(tx.account) === "network" ? "network" : "cash";
      const isDep = tx.type === "deposit";
      entries.push({
        docId: tx.id,
        deletable: true,
        source: "treasury",
        dateMs,
        kind: isDep ? "إيداع خزينة" : "سحب خزينة",
        account: acc,
        inAmt: isDep ? amt : 0,
        outAmt: isDep ? 0 : amt,
        status: "approved",
        note: rawNote || (isDep ? "إيداع خزينة" : "سحب خزينة"),
        by
      });
    }
  });

  entries.sort((a, b) => (b.dateMs || 0) - (a.dateMs || 0));
  custodyEntries.sort((a, b) => (b.dateMs || 0) - (a.dateMs || 0));
  pendingHandovers.sort((a, b) => (b.dateMs || 0) - (a.dateMs || 0));

  let cashIn = 0, cashOut = 0, networkIn = 0, networkOut = 0;
  entries.forEach((e) => {
    if (e.account === "cash") {
      cashIn += e.inAmt;
      cashOut += e.outAmt;
    } else {
      networkIn += e.inAmt;
      networkOut += e.outAmt;
    }
  });

  const cashBalance = Number((cashIn - cashOut).toFixed(2));
  const networkBalance = Number((networkIn - networkOut).toFixed(2));
  const custodyBalance = Number((custodyIn - custodyOut).toFixed(2));

  return {
    cashIn: Number(cashIn.toFixed(2)),
    cashOut: Number(cashOut.toFixed(2)),
    cashBalance,
    networkIn: Number(networkIn.toFixed(2)),
    networkOut: Number(networkOut.toFixed(2)),
    networkBalance,
    totalLiquidity: Number((cashBalance + networkBalance).toFixed(2)),
    custodyIn: Number(custodyIn.toFixed(2)),
    custodyOut: Number(custodyOut.toFixed(2)),
    custodyProfitTransferred: Number(custodyProfitTransferred.toFixed(2)),
    custodyBalance,
    custodyEntries,
    pendingHandoverCount,
    pendingHandoverSum: Number(pendingHandoverSum.toFixed(2)),
    pendingHandovers,
    entries
  };
}

/* ==========================================================================
   محرك الإشعارات الموحد والقابل للتوسّع (Unified Notifications Engine)
   ========================================================================== */
const customNotificationProviders = [];

export function registerNotificationProvider(providerFn) {
  if (typeof providerFn === "function") {
    customNotificationProviders.push(providerFn);
  }
}

export function clearNotificationProviders() {
  customNotificationProviders.length = 0;
}

export function buildSystemNotifications({
  returnsList = [],
  treasuryTx = [],
  extraItems = [],
  user = null
} = {}) {
  const activeUser = user || getActiveUser();
  const groups = [];
  let totalCount = 0;

  if (!activeUser || hasPermission("returns", activeUser)) {
    const supMap = new Map();
    let totalPendingSims = 0;

    (returnsList || []).forEach((ret) => {
      if (!ret || ret.deleted) return;
      if (ret.supplierStatus !== "pending_supplier") return;
      totalPendingSims += 1;

      const supName = cleanStr(ret.supplierName, "مورد غير محدد");
      const key = normalizeArabicName(supName) || supName;
      if (!supMap.has(key)) {
        supMap.set(key, {
          name: supName,
          count: 0,
          estDeduction: 0,
          serials: []
        });
      }
      const g = supMap.get(key);
      g.count += 1;
      g.estDeduction += toNumber(ret.calculatedRemainingDeduction, 0);
      const ser = cleanSerial(ret.serial || "");
      if (ser) g.serials.push(ser);
    });

    const supItems = Array.from(supMap.values())
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ar"))
      .map((g) => {
        const shownSerials = g.serials.slice(0, 3).map((s) => (s.length > 8 ? `…${s.slice(-6)}` : s)).join("، ");
        const extraMore = g.serials.length > 3 ? ` (+${fmtNum(g.serials.length - 3)} أخرى)` : "";
        return {
          itemClass: "supplier",
          icon: "🔄",
          title: `المورد "${g.name}" لديه (${fmtNum(g.count)}) تعويض معلّق`,
          desc: shownSerials
            ? `الشرائح التالفة: ${shownSerials}${extraMore}`
            : "شرائح تالفة بانتظار تعويض المورد بشريحة أو خصم باقي المدة",
          metaLeft: g.estDeduction > 0
            ? `فرق المدة المقدّر: ${fmtNum(g.estDeduction)} ر.س`
            : "بانتظار رد المورد",
          metaRight: "فتح المرتجعات ←",
          href: "returns.html"
        };
      });

    if (supItems.length) {
      groups.push({
        key: "supplier_compensations",
        label: `تعويضات الموردين المعلّقة (${fmtNum(totalPendingSims)} شريحة)`,
        items: supItems
      });
      totalCount += supItems.length;
    }
  }

  if (!activeUser || isAdmin(activeUser) || hasPermission("treasury", activeUser)) {
    const handoverItems = [];
    let pendingSum = 0;

    (treasuryTx || [])
      .filter((tx) => tx && !tx.deleted && tx.type === "handover" && normalizeHandoverStatus(tx.approvalStatus ?? tx.status) === "pending")
      .sort((a, b) => extractRecordMs(b) - extractRecordMs(a))
      .forEach((tx) => {
        const amt = toNumber(tx.amount, 0);
        if (amt <= 0) return;
        pendingSum += amt;
        const acc = normalizeAccount(tx.account);
        const by = cleanStr(tx.createdBy || tx.createdByName || tx.username || tx.user, "مستخدم النظام");
        const note = cleanStr(tx.note, "");
        const dateMs = extractRecordMs(tx);

        handoverItems.push({
          itemClass: "handover",
          icon: "🏦",
          title: `عهدة (${accLabel(acc)}) — ${fmtNum(amt)} ر.س`,
          desc: note ? `${note} — بواسطة: ${by}` : `بواسطة: ${by} — بانتظار اعتماد مدير النظام`,
          metaLeft: dateMs ? formatDateTime(dateMs) : "معلّق",
          metaRight: "مراجعة الخزينة ←",
          href: "treasury.html"
        });
      });

    if (handoverItems.length) {
      groups.push({
        key: "pending_handovers",
        label: `العهد المعلّقة (${fmtNum(pendingSum)} ر.س)`,
        items: handoverItems
      });
      totalCount += handoverItems.length;
    }
  }

  const extraBuckets = new Map();
  const collectExtra = (rawList) => {
    (Array.isArray(rawList) ? rawList : []).forEach((it) => {
      if (!it || !it.title) return;
      const gKey = cleanStr(it.groupKey, "other");
      const gLabel = cleanStr(it.groupLabel, "تنبيهات أخرى");
      if (!extraBuckets.has(gKey)) extraBuckets.set(gKey, { key: gKey, label: gLabel, items: [] });
      extraBuckets.get(gKey).items.push({
        itemClass: cleanStr(it.itemClass, "stock"),
        icon: cleanStr(it.icon, "🔔"),
        title: cleanStr(it.title),
        desc: cleanStr(it.desc, ""),
        metaLeft: cleanStr(it.metaLeft, ""),
        metaRight: cleanStr(it.metaRight, "عرض ←"),
        href: cleanStr(it.href, "dashboard.html")
      });
    });
  };

  collectExtra(extraItems);
  customNotificationProviders.forEach((fn) => {
    try {
      collectExtra(fn({ returnsList, treasuryTx, user: activeUser }));
    } catch (err) {
      console.warn("Notification provider skipped:", err);
    }
  });

  extraBuckets.forEach((bucket) => {
    if (bucket.items.length) {
      groups.push(bucket);
      totalCount += bucket.items.length;
    }
  });

  return { totalCount, groups };
}

let notifGlobalBound = false;

export function mountNotificationBell(mountTarget, notifData = { totalCount: 0, groups: [] }) {
  const container = typeof mountTarget === "string"
    ? document.getElementById(mountTarget)
    : mountTarget;
  if (!container) return;

  const total = Math.max(0, toNumber(notifData?.totalCount, 0));
  const groups = Array.isArray(notifData?.groups) ? notifData.groups : [];
  const badgeText = total > 99 ? "99+" : String(total);

  let bodyHtml = "";
  if (!groups.length) {
    bodyHtml = `<div class="notif-empty">✅ لا توجد إشعارات أو طلبات معلّقة حالياً</div>`;
  } else {
    bodyHtml = groups.map((g) => `
      <div class="notif-group-title">
        <span>${escapeHtml(g.label)}</span>
        <span>${fmtNum(g.items.length)}</span>
      </div>
      ${g.items.map((item) => `
        <a href="${escapeHtml(item.href || "#")}" class="notif-item ${escapeHtml(item.itemClass || "")}">
          <span class="notif-item-icon" aria-hidden="true">${escapeHtml(item.icon || "🔔")}</span>
          <span class="notif-item-body">
            <strong class="notif-item-title">${escapeHtml(item.title)}</strong>
            ${item.desc ? `<span class="notif-item-desc" style="display:block;">${escapeHtml(item.desc)}</span>` : ""}
            <span class="notif-item-meta">
              <span>${escapeHtml(item.metaLeft || "")}</span>
              <span>${escapeHtml(item.metaRight || "")}</span>
            </span>
          </span>
        </a>
      `).join("")}
    `).join("");
  }

  const user = getActiveUser();
  const canReturns = !user || hasPermission("returns", user);
  const canTreasury = !user || isAdmin(user) || hasPermission("treasury", user);

  container.className = "notif-wrap";
  container.innerHTML = `
    <button
      type="button"
      id="notifBellBtn"
      class="notif-btn${total > 0 ? " has-alerts" : ""}"
      aria-label="الإشعارات"
      aria-expanded="false"
      title="الإشعارات والتنبيهات"
    >
      <span class="notif-bell-icon" aria-hidden="true">🔔</span>
      <span class="notif-badge${total > 0 ? " show" : ""}">${escapeHtml(badgeText)}</span>
    </button>
    <div id="notifPopover" class="notif-popover" role="region" aria-label="قائمة الإشعارات">
      <div class="notif-head">
        <strong>🔔 الإشعارات والتنبيهات</strong>
        <span class="notif-head-pill">${total > 0 ? `${fmtNum(total)} نشط` : "لا توجد تنبيهات"}</span>
      </div>
      <div class="notif-list">${bodyHtml}</div>
      <div class="notif-footer">
        ${canReturns ? `<a href="returns.html">المرتجعات والضمان</a>` : `<span></span>`}
        ${canTreasury ? `<a href="treasury.html">الخزينة والعهد</a>` : `<span></span>`}
      </div>
    </div>
  `;

  const bellBtn = container.querySelector("#notifBellBtn");
  const popover = container.querySelector("#notifPopover");

  bellBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = popover.classList.toggle("open");
    bellBtn.setAttribute("aria-expanded", String(isOpen));
  });

  if (!notifGlobalBound) {
    notifGlobalBound = true;
    document.addEventListener("click", (e) => {
      document.querySelectorAll(".notif-popover.open").forEach((pop) => {
        if (!pop.closest(".notif-wrap")?.contains(e.target)) {
          pop.classList.remove("open");
          pop.closest(".notif-wrap")?.querySelector("#notifBellBtn")?.setAttribute("aria-expanded", "false");
        }
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".notif-popover.open").forEach((pop) => {
          pop.classList.remove("open");
          pop.closest(".notif-wrap")?.querySelector("#notifBellBtn")?.setAttribute("aria-expanded", "false");
        });
      }
    });
  }
}
