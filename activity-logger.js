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

export function getCurrentActor() {
  try {
    const raw = sessionStorage.getItem("tajnet_user") || localStorage.getItem("tajnet_session");
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && (parsed.name || parsed.username || parsed.email)) {
      return {
        name: parsed.name || parsed.username || parsed.email,
        role: parsed.role || "staff"
      };
    }
  } catch (_) {}
  return { name: "مستخدم النظام", role: "staff" };
}

/**
 * تسجيل حركة جديدة في مجموعة activity_logs
 * @param {Object} payload
 * @param {"auth"|"sales"|"inventory"|"returns"|"ledgers"|"expenses"|"system"} payload.category
 * @param {string} payload.action
 * @param {string} payload.details
 * @param {string} [payload.target]
 */
export async function logActivity({ category = "system", action = "", details = "", target = "" }) {
  try {
    const actor = getCurrentActor();
    const nowMs = Date.now();
    await addDoc(collection(db, "activity_logs"), {
      category,
      action,
      details,
      target,
      actorName: actor.name,
      actorRole: actor.role,
      timestampMs: nowMs,
      createdAt: serverTimestamp()
    });
  } catch (err) {
    console.warn("Activity log skipped:", err);
  }
}
