import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { auth, firestore } from "./firebase";
import {
  AIRecommendation,
  AppNotification,
  AuthLog,
  BrandProfile,
  ContentPlan,
  PerformanceMetric,
  Role,
  User,
} from "../domain/types";

export function authMessage(err: unknown): string {
  const code = String((err as { code?: string })?.code || "");
  if (code.includes("email-already-in-use")) return "This email is already registered.";
  if (code.includes("invalid-email")) return "That email is not valid.";
  if (code.includes("weak-password")) return "Password needs 8+ characters with letters and a number.";
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")) {
    return "Email or password is not correct.";
  }
  if (code.includes("user-disabled")) return "This account is disabled.";
  if (code.includes("too-many-requests")) return "Too many tries. Wait a minute.";
  if (code.includes("network")) return "No internet. Check the connection.";
  return "Firebase could not finish that. Check Auth, Firestore, and rules.";
}

export async function cloudRegister(name: string, email: string, password: string, role: Role = "user") {
  const cred = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  await updateProfile(cred.user, { displayName: name.trim() });
  const assigned: Role = isListedAdmin(email) ? "admin" : role;
  const row: User = {
    id: cred.user.uid,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: "firebase-auth",
    role: assigned,
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(firestore, "users", cred.user.uid), { ...row, onboarded: false });
  await addDoc(collection(firestore, "authLogs"), {
    email: row.email,
    at: new Date().toISOString(),
    ok: true,
    note: "register",
    createdAt: serverTimestamp(),
  });
  return row;
}

const ADMIN_EMAILS = ["admin@brandguider.app", "asherzaki960@gmail.com"];

export function isListedAdmin(email: string) {
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export async function promoteListedAdmins(people: User[]) {
  await Promise.all(
    people
      .filter((person) => isListedAdmin(person.email) && person.role !== "admin" && !person.disabled)
      .map((person) => updateDoc(doc(firestore, "users", person.id), { role: "admin" }).catch(() => undefined))
  );
}

async function ensureAdminDoc(uid: string, email: string) {
  const ref = doc(firestore, "users", uid);
  const snap = await getDoc(ref);
  const data = snap.exists() ? snap.data() : {};
  if (data.disabled) return;
  if (data.role === "admin") return;
  await setDoc(
    ref,
    {
      id: uid,
      name: data.name || auth.currentUser?.displayName || "Admin",
      email,
      passwordHash: "firebase-auth",
      role: "admin",
      createdAt: data.createdAt || new Date().toISOString(),
      onboarded: data.onboarded ?? true,
    },
    { merge: true }
  );
}

export async function cloudLogin(email: string, password: string) {
  const clean = email.trim().toLowerCase();
  const cred = await signInWithEmailAndPassword(auth, clean, password);
  const existing = await readUser(cred.user.uid);
  if (existing?.disabled) {
    await signOut(auth);
    throw { code: "auth/user-disabled" };
  }
  if (isListedAdmin(clean)) await ensureAdminDoc(cred.user.uid, clean);
  await addDoc(collection(firestore, "authLogs"), {
    email: clean,
    at: new Date().toISOString(),
    ok: true,
    note: "login",
    createdAt: serverTimestamp(),
  }).catch(() => undefined);
  return cred.user.uid;
}

export async function cloudLogout() {
  await signOut(auth);
}

export async function cloudReset(email: string) {
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function readUser(uid: string): Promise<User | null> {
  const snap = await getDoc(doc(firestore, "users", uid));
  if (!snap.exists()) return null;
  const data = snap.data() as User & { onboarded?: boolean };
  return { ...data, id: uid, passwordHash: data.passwordHash || "firebase-auth" };
}

export async function setOnboarded(uid: string) {
  await setDoc(doc(firestore, "users", uid), { onboarded: true }, { merge: true });
}

export async function isOnboarded(uid: string) {
  const snap = await getDoc(doc(firestore, "users", uid));
  return Boolean(snap.exists() && snap.data()?.onboarded);
}

function col(uid: string, name: string) {
  return collection(firestore, "users", uid, name);
}

export async function loadBundle(uid: string) {
  const user = await readUser(uid);
  const profileSnap = await getDoc(doc(firestore, "users", uid, "meta", "profile"));
  const [plans, metrics, recs, notifications] = await Promise.all([
    getDocs(col(uid, "plans")),
    getDocs(col(uid, "metrics")),
    getDocs(col(uid, "recs")),
    getDocs(col(uid, "notifications")),
  ]);
  const byDate = (a: string, b: string) => (b || "").localeCompare(a || "");
  return {
    user,
    onboarded: user ? await isOnboarded(uid) : false,
    profile: profileSnap.exists() ? (profileSnap.data() as BrandProfile) : null,
    plans: plans.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ContentPlan, "id">) }))
      .sort((a, b) => byDate(a.createdAt, b.createdAt)),
    metrics: metrics.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PerformanceMetric, "id">) }))
      .sort((a, b) => byDate(a.date, b.date)),
    recs: recs.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<AIRecommendation, "id">) }))
      .sort((a, b) => byDate(a.createdAt, b.createdAt)),
    notifications: notifications.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<AppNotification, "id">) }))
      .sort((a, b) => byDate(a.createdAt, b.createdAt)),
  };
}

export async function saveProfileDoc(uid: string, profile: BrandProfile) {
  await setDoc(doc(firestore, "users", uid, "meta", "profile"), profile);
}

export async function addPlanDoc(uid: string, plan: ContentPlan) {
  const ref = doc(col(uid, "plans"), plan.id);
  await setDoc(ref, plan);
}

export async function removePlanDoc(uid: string, id: string) {
  await deleteDoc(doc(firestore, "users", uid, "plans", id));
}

export async function addMetricDoc(uid: string, row: PerformanceMetric) {
  await setDoc(doc(col(uid, "metrics"), row.id), row);
}

export async function addRecDocs(uid: string, rows: AIRecommendation[]) {
  await Promise.all(rows.map((row) => setDoc(doc(col(uid, "recs"), row.id), row)));
}

export async function addNoteDoc(uid: string, note: AppNotification) {
  await setDoc(doc(col(uid, "notifications"), note.id), note);
}

export async function markNote(uid: string, id: string) {
  await updateDoc(doc(firestore, "users", uid, "notifications", id), { read: true });
}

export async function markAllNotes(uid: string, notes: AppNotification[]) {
  await Promise.all(
    notes.filter((n) => !n.read).map((n) => updateDoc(doc(firestore, "users", uid, "notifications", n.id), { read: true }))
  );
}

export async function patchPlan(uid: string, id: string, patch: Partial<ContentPlan>) {
  await updateDoc(doc(firestore, "users", uid, "plans", id), patch);
}

export async function listUsers(): Promise<User[]> {
  const snap = await getDocs(collection(firestore, "users"));
  return snap.docs.map((d) => {
    const data = d.data() as User;
    return { ...data, id: d.id, passwordHash: "firebase-auth", disabled: Boolean(data.disabled) };
  });
}

async function collectionCount(uid: string, name: string) {
  try {
    const snap = await getDocs(col(uid, name));
    return snap.size;
  } catch {
    return -1;
  }
}

export async function listDirectory(): Promise<User[]> {
  const people = await listUsers();
  return Promise.all(
    people.map(async (person) => {
      const metrics = await collectionCount(person.id, "metrics");
      const tips = await collectionCount(person.id, "recs");
      const plans = await collectionCount(person.id, "plans");
      return {
        ...person,
        metricCount: metrics >= 0 ? metrics : person.metricCount || 0,
        tipCount: tips >= 0 ? tips : person.tipCount || 0,
        planCount: plans >= 0 ? plans : person.planCount || 0,
      };
    })
  );
}

export async function publishDirectory(
  uid: string,
  payload: { profile: BrandProfile | null; plans: ContentPlan[]; metrics: PerformanceMetric[]; recs: AIRecommendation[] }
) {
  await setDoc(
    doc(firestore, "users", uid),
    {
      metricCount: payload.metrics.length,
      tipCount: payload.recs.length,
      planCount: payload.plans.length,
      snapshot: JSON.parse(
        JSON.stringify({
          profile: payload.profile,
          plans: payload.plans,
          metrics: payload.metrics,
        })
      ),
    },
    { merge: true }
  );
}

export async function readAccountSnapshot(uid: string) {
  const snap = await getDoc(doc(firestore, "users", uid));
  const saved = (snap.data()?.snapshot || {}) as {
    profile?: BrandProfile | null;
    plans?: ContentPlan[];
    metrics?: PerformanceMetric[];
  };
  return {
    user: await readUser(uid),
    profile: saved.profile || null,
    plans: saved.plans || [],
    metrics: saved.metrics || [],
  };
}

export async function disableUser(uid: string, actorId: string) {
  if (uid === actorId) throw new Error("You cannot disable your own account.");
  const person = await readUser(uid);
  if (!person) throw new Error("That account is already gone.");
  if (person.role === "admin" || isListedAdmin(person.email)) throw new Error("Admin accounts stay active.");
  await updateDoc(doc(firestore, "users", uid), { disabled: true });
  for (const name of ["plans", "metrics", "recs", "notifications"]) {
    try {
      const snap = await getDocs(col(uid, name));
      await Promise.all(snap.docs.map((row) => deleteDoc(row.ref)));
    } catch {
      /* live rules may only allow the disabled flag */
    }
  }
  await deleteDoc(doc(firestore, "users", uid, "meta", "profile")).catch(() => undefined);
}

export async function listLogs(): Promise<AuthLog[]> {
  const snap = await getDocs(collection(firestore, "authLogs"));
  return snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<AuthLog, "id">) }))
    .sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")))
    .slice(0, 20);
}

export async function logFail(email: string) {
  await addDoc(collection(firestore, "authLogs"), {
    email: email.trim().toLowerCase(),
    at: new Date().toISOString(),
    ok: false,
    note: "failed-login",
    createdAt: serverTimestamp(),
  });
}
