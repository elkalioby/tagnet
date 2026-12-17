import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyB8mzNKQvCW2hQJF9yIEE5D1vxYoEQPlq4",
  authDomain: "tagnet-1ebb0.firebaseapp.com",
  projectId: "tagnet-1ebb0",
  storageBucket: "tagnet-1ebb0.firebasestorage.app",
  messagingSenderId: "402830091232",
  appId: "1:402830091232:web:bbe5394218216de57e0185"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const db = getFirestore(app);

export const UNIFIED_SESSION_KEY = "tajnet_session";
export const LEGACY_SESSION_KEYS = ["tajnet_user", "tagnet_user"];
export const UNIFIED_ACTIVITY_LOG_KEY = "tajnet_activity_logs";
export const UNIFIED_SYNC_QUEUE_KEY = "tajnet_sync_queue";

export function getUnifiedSession() {
  try {
    const raw =
      localStorage.getItem(UNIFIED_SESSION_KEY) ||
      sessionStorage.getItem(UNIFIED_SESSION_KEY) ||
      sessionStorage.getItem("tajnet_user") ||
      localStorage.getItem("tagnet_user") ||
      "";
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const u = parsed?.user || parsed;
    if (!u || typeof u !== "object") return null;
    const displayName = String(u.name || u.username || u.email || "").trim();
    if (!displayName) return null;
    return {
      name: displayName,
      username: String(u.username || u.name || u.email || "").trim(),
      email: String(u.email || "").trim(),
      role: String(u.role || "staff").trim(),
      permissions: Array.isArray(u.permissions) ? u.permissions : []
    };
  } catch (_) {
    return null;
  }
}

export function setUnifiedSession(sessionData) {
  try {
    if (!sessionData || typeof sessionData !== "object") return;
    const u = sessionData.user || sessionData;
    const normalized = {
      name: String(u.name || u.username || u.email || "مستخدم النظام").trim(),
      username: String(u.username || u.name || u.email || "").trim(),
      email: String(u.email || "").trim(),
      role: String(u.role || "staff").trim(),
      permissions: Array.isArray(u.permissions) ? u.permissions : []
    };
    localStorage.setItem(UNIFIED_SESSION_KEY, JSON.stringify(normalized));
    sessionStorage.setItem(UNIFIED_SESSION_KEY, JSON.stringify(normalized));
    sessionStorage.setItem("tajnet_user", JSON.stringify(normalized));
  } catch (_) {}
}

export function clearUnifiedSession() {
  try {
    localStorage.removeItem(UNIFIED_SESSION_KEY);
    sessionStorage.removeItem(UNIFIED_SESSION_KEY);
    sessionStorage.removeItem("tajnet_user");
    localStorage.removeItem("tagnet_user");
  } catch (_) {}
}

export function getCurrentActor() {
  const s = getUnifiedSession();
  if (s && s.name) {
    return {
      name: s.name,
      username: s.username || s.name,
      role: s.role || "staff",
      permissions: s.permissions || []
    };
  }
  return {
    name: "مستخدم النظام",
    username: "مستخدم النظام",
    role: "staff",
    permissions: []
  };
}

/**
 * تسجيل حركة جديدة في مجموعة activity_logs بصيغة موحدة
 * يدعم تمرير كائن { category, action, details, target } أو وسائط نصية للتوافق
 */
export async function logActivity(payload, legacyModule = "", legacyDetails = "", legacyTarget = "") {
  try {
    const actor = getCurrentActor();
    const nowMs = Date.now();

    let category = "system";
    let action = "";
    let details = "";
    let target = "";
    let section = "";

    if (payload && typeof payload === "object") {
      category = payload.category || "system";
      action = payload.action || "";
      details = payload.details || "";
      target = payload.target || "";
      section = payload.section || "";
    } else {
      action = String(payload || "");
      section = String(legacyModule || "");
      details = String(legacyDetails || "");
      target = String(legacyTarget || "");
      const secLower = section.toLowerCase();
      if (secLower.includes("مرتجع")) category = "returns";
      else if (secLower.includes("شرائح") || secLower.includes("مخزون")) category = "inventory";
      else if (secLower.includes("مبيعات") || secLower.includes("فاتورة")) category = "sales";
      else if (secLower.includes("عملاء") || secLower.includes("مورد") || secLower.includes("خزينة")) category = "ledgers";
      else if (secLower.includes("مصروف")) category = "expenses";
      else if (secLower.includes("جلسة") || secLower.includes("دخول") || secLower.includes("خروج")) category = "auth";
      else category = "system";
    }

    const record = {
      category,
      section: section || category,
      action,
      details,
      target: String(target || ""),
      targetId: String(target || ""),
      actorName: actor.name,
      actorRole: actor.role,
      user: actor.username || actor.name,
      username: actor.username || actor.name,
      timestampMs: nowMs,
      timestamp: new Date(nowMs).toISOString()
    };

    try {
      const existing = JSON.parse(localStorage.getItem(UNIFIED_ACTIVITY_LOG_KEY) || "[]");
      const nextList = [{ id: `log_${nowMs}_${Math.random().toString(36).slice(2, 7)}`, ...record }, ...(Array.isArray(existing) ? existing : [])].slice(0, 500);
      localStorage.setItem(UNIFIED_ACTIVITY_LOG_KEY, JSON.stringify(nextList));
    } catch (_) {}

    await addDoc(collection(db, "activity_logs"), {
      ...record,
      createdAt: serverTimestamp()
    });
  } catch (err) {
    console.warn("Activity log skipped:", err);
  }
}
```[cite: 25]

ارفع هذا الملف باسم `activity-logger.js` إلى GitHub مع نسخة `users.html` المحدثة، ثم افتح الصفحة واضغط **Ctrl + F5**. هل ظهرت قائمة المستخدمين في الجدول؟
