/* ==========================================================================
   تاج النت (TajNet) — مسجل الحركات والعمليات الموحد (Unified Activity Logger)
   ملاحظة: قم بتسمية هذا الملف activity-logger.js عند رفعه للموقع
   ========================================================================== */

import {
  db,
  doc,
  setDoc,
  serverTimestamp,
  getActiveUser,
  cleanStr,
  toEnglishDigits,
  queueSyncOp
} from "./app-core.js";

export const LOCAL_ACTIVITY_LOGS_KEY = "tajnet_activity_logs";

export const CATEGORY_META = {
  auth:      { label: "دخول وخروج", cls: "badge-info" },
  sales:     { label: "الفواتير",    cls: "badge-success" },
  inventory: { label: "المخزون",    cls: "badge-warning" },
  returns:   { label: "المرتجعات",  cls: "badge-purple" },
  ledgers:   { label: "الحسابات",   cls: "badge-muted" },
  treasury:  { label: "الخزينة",    cls: "badge-info" },
  expenses:  { label: "المصروفات",  cls: "badge-danger" },
  users:     { label: "المستخدمين", cls: "badge-purple" },
  reports:   { label: "التقارير",   cls: "badge-info" },
  system:    { label: "النظام",     cls: "badge-warning" }
};

export function normalizeCategory(rawCategory = "", rawModule = "") {
  const c = String(rawCategory || "").trim().toLowerCase();
  if (CATEGORY_META[c]) return c;
  if (c === "devices" || c === "sims") return "inventory";

  const m = String(rawModule || rawCategory || "").trim().toLowerCase();
  if (m.includes("دخول") || m.includes("خروج") || m.includes("جلسة") || m.includes("auth")) return "auth";
  if (m.includes("بيع") || m.includes("فاتور") || m.includes("pos") || m.includes("sales")) return "sales";
  if (m.includes("شريح") || m.includes("جهاز") || m.includes("روتر") || m.includes("مخزون") || m.includes("sim") || m.includes("device")) return "inventory";
  if (m.includes("مرتجع") || m.includes("ضمان") || m.includes("return")) return "returns";
  if (m.includes("خزين") || m.includes("عهد") || m.includes("شبكة") || m.includes("treasury")) return "treasury";
  if (m.includes("عميل") || m.includes("مورد") || m.includes("حساب") || m.includes("ledger")) return "ledgers";
  if (m.includes("مصروف") || m.includes("ربح") || m.includes("expense")) return "expenses";
  if (m.includes("مستخدم") || m.includes("صلاح") || m.includes("user")) return "users";
  if (m.includes("تقرير") || m.includes("report")) return "reports";
  return "system";
}

export function getCurrentActor() {
  const u = getActiveUser();
  if (u) {
    return {
      name: cleanStr(u.name || u.username || u.email, "مستخدم النظام"),
      username: cleanStr(u.username || u.name, "system"),
      role: cleanStr(u.role, "staff"),
      hidden: u.hidden === true
    };
  }
  return { name: "مستخدم النظام", username: "system", role: "staff", hidden: false };
}

/**
 * تسجيل حركة جديدة ببنية موحدة في Firestore (activity_logs) مع دعم العمل دون اتصال
 * @param {Object} payload
 * @param {"auth"|"sales"|"inventory"|"returns"|"ledgers"|"treasury"|"expenses"|"users"|"reports"|"system"} payload.category
 * @param {string} payload.action
 * @param {string} payload.details
 * @param {string} [payload.target]
 * @param {Object} [payload.actorOverride]
 */
export async function logActivity({
  category = "system",
  action = "",
  details = "",
  target = "",
  actorOverride = null
} = {}) {
  const actor = actorOverride
    ? {
        name: cleanStr(actorOverride.name || actorOverride.username, "مستخدم النظام"),
        role: cleanStr(actorOverride.role, "staff"),
        hidden: actorOverride.hidden === true
      }
    : getCurrentActor();

  // عدم تسجيل أي حركة في السجل إذا كان المستخدم مخفياً (hidden: true)
  if (actor.hidden === true) {
    return null;
  }

  const nowMs = Date.now();
  const logId = `act_${nowMs}_${Math.random().toString(36).slice(2, 8)}`;
  const normCategory = normalizeCategory(category);

  const localEntry = {
    id: logId,
    category: normCategory,
    action: toEnglishDigits(cleanStr(action, "-")),
    details: toEnglishDigits(cleanStr(details, "-")),
    target: toEnglishDigits(cleanStr(target, "")),
    actorName: actor.name,
    actorRole: actor.role,
    timestampMs: nowMs,
    createdAtMs: nowMs,
    timestamp: new Date(nowMs).toISOString()
  };

  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_ACTIVITY_LOGS_KEY) || "[]");
    const list = Array.isArray(raw) ? raw : [];
    list.unshift(localEntry);
    localStorage.setItem(LOCAL_ACTIVITY_LOGS_KEY, JSON.stringify(list.slice(0, 500)));
  } catch (_) {}

  try {
    if (!navigator.onLine) throw new Error("offline");
    await setDoc(
      doc(db, "activity_logs", logId),
      {
        ...localEntry,
        createdAt: serverTimestamp()
      },
      { merge: true }
    );
  } catch (_) {
    queueSyncOp({
      op: "set",
      col: "activity_logs",
      id: logId,
      data: localEntry
    });
  }

  return localEntry;
}
