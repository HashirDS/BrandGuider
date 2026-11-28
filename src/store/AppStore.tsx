import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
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
import {
  aiReady,
  engagementRate,
  goalMarksHit,
  goalProgress,
  isPlanDue,
  localRecommendations,
  passwordOk,
  planError,
  validateMetrics,
} from "../domain/rules";
import { uid } from "../services/storage";
import { auth } from "../services/firebase";
import { geminiReady, writeTips } from "../services/gemini";
import { cancelPlanReminder, pingNow, schedulePlanReminder, syncPlanReminders } from "../services/notify";
import {
  addMetricDoc,
  addNoteDoc,
  addPlanDoc,
  addRecDocs,
  authMessage,
  cloudLogin,
  cloudLogout,
  cloudRegister,
  cloudReset,
  disableUser,
  isListedAdmin,
  isOnboarded,
  listDirectory,
  listLogs,
  loadBundle,
  logFail,
  markAllNotes,
  markNote,
  patchPlan,
  promoteListedAdmins,
  publishDirectory,
  removePlanDoc,
  saveProfileDoc,
  setOnboarded,
} from "../services/cloud";

type Ctx = {
  ready: boolean;
  user: User | null;
  profile: BrandProfile | null;
  plans: ContentPlan[];
  metrics: PerformanceMetric[];
  recs: AIRecommendation[];
  notifications: AppNotification[];
  authLogs: AuthLog[];
  users: User[];
  onboarded: boolean;
  register: (name: string, email: string, password: string, role?: Role) => Promise<string | null>;
  login: (email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
  resetPassword: (email: string, next: string) => Promise<string | null>;
  saveProfile: (patch: Partial<BrandProfile>) => Promise<string | null>;
  addPlan: (plan: Omit<ContentPlan, "id" | "userId" | "createdAt">) => Promise<string | null>;
  removePlan: (id: string) => Promise<void>;
  addMetric: (m: Omit<PerformanceMetric, "id" | "userId" | "engagementRate">) => Promise<string | null>;
  generateAI: () => Promise<string | null>;
  geminiOn: boolean;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  finishOnboarding: () => Promise<void>;
  disableAccount: (uid: string) => Promise<string | null>;
};

const C = createContext<Ctx>(null as any);
export const useApp = () => useContext(C);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<BrandProfile | null>(null);
  const [plans, setPlans] = useState<ContentPlan[]>([]);
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [recs, setRecs] = useState<AIRecommendation[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [authLogs, setAuthLogs] = useState<AuthLog[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [onboarded, setOnboardedFlag] = useState(false);

  const refreshAdmin = async (who: User | null) => {
    if (!who || who.role !== "admin") {
      setUsers(who ? [who] : []);
      setAuthLogs([]);
      return;
    }
    try {
      const people = await listDirectory();
      await promoteListedAdmins(people);
      setUsers(await listDirectory());
      setAuthLogs(await listLogs());
    } catch {
      setUsers([who]);
    }
  };

  const hydrate = async (uid: string) => {
    const bundle = await loadBundle(uid);
    const row =
      bundle.user || {
        id: uid,
        name: auth.currentUser?.displayName || "User",
        email: auth.currentUser?.email || "",
        passwordHash: "firebase-auth",
        role: "user" as const,
        createdAt: new Date().toISOString(),
      };
    if (row.disabled) {
      await cloudLogout();
      return;
    }
    if (isListedAdmin(row.email || auth.currentUser?.email || "")) row.role = "admin";
    setUser(row);
    setProfile(bundle.profile);
    setPlans(bundle.plans);
    setMetrics(bundle.metrics);
    setRecs(bundle.recs);
    setNotifications(bundle.notifications);
    setOnboardedFlag(bundle.onboarded || (await isOnboarded(uid)));
    await publishDirectory(uid, {
      profile: bundle.profile,
      plans: bundle.plans,
      metrics: bundle.metrics,
      recs: bundle.recs,
    }).catch(() => undefined);
    await refreshAdmin(row);
    await syncPlanReminders(bundle.plans);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      try {
        if (!fbUser) {
          setUser(null);
          setProfile(null);
          setPlans([]);
          setMetrics([]);
          setRecs([]);
          setNotifications([]);
          setUsers([]);
          setAuthLogs([]);
          setOnboardedFlag(false);
        } else {
          await hydrate(fbUser.uid);
        }
      } catch (err) {
        console.warn(err);
      } finally {
        setReady(true);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user || user.role === "admin") return;
    const fireDue = async () => {
      const extra: AppNotification[] = [];
      for (const p of plans) {
        if (p.userId !== user.id || !isPlanDue(p) || p.reminderFired) continue;
        const note: AppNotification = {
          id: uid("due"),
          userId: user.id,
          title: `Time to post · ${p.platform}`,
          body: `It is ${p.time} on ${p.date}. Copy your caption into ${p.platform}: ${p.caption || "(no caption)"}`,
          createdAt: new Date().toISOString(),
          read: false,
          kind: "due",
          planId: p.id,
        };
        extra.push(note);
        await patchPlan(user.id, p.id, { reminderFired: true });
        await addNoteDoc(user.id, note);
      }
      if (!extra.length) return;
      setPlans((rows) => rows.map((p) => (extra.some((n) => n.planId === p.id) ? { ...p, reminderFired: true } : p)));
      setNotifications((rows) => [...extra, ...rows]);
    };
    fireDue();
    const id = setInterval(fireDue, 15000);
    return () => clearInterval(id);
  }, [user, plans]);

  const value = useMemo<Ctx>(() => {
    return {
      ready,
      user,
      profile,
      plans,
      metrics,
      recs,
      notifications,
      authLogs,
      users,
      onboarded,
      geminiOn: geminiReady(),
      async register(name, email, password, role = "user") {
        if (!name.trim() || !email.includes("@")) return "Name and a valid email are required.";
        if (!passwordOk(password)) return "Password needs 8+ characters with letters and a number.";
        try {
          await cloudRegister(name, email, password, role);
          return null;
        } catch (err) {
          return authMessage(err);
        }
      },
      async login(email, password) {
        try {
          await cloudLogin(email, password);
          return null;
        } catch (err) {
          try {
            await logFail(email);
          } catch {
            /* rules may block unauthenticated logs */
          }
          const msg = authMessage(err);
          if (email.trim().toLowerCase() === "zarish@brandguider.app" && msg.includes("not correct")) {
            return "That sample login no longer matches Firebase. Create an account on this screen instead.";
          }
          return msg;
        }
      },
      async logout() {
        await cloudLogout();
      },
      async resetPassword(email) {
        if (!email.includes("@")) return "Type the account email.";
        try {
          await cloudReset(email);
          return null;
        } catch (err) {
          return authMessage(err);
        }
      },
      async saveProfile(patch) {
        if (!user) return "Sign in first.";
        const now = new Date().toISOString();
        const next: BrandProfile = {
          userId: user.id,
          niche: "",
          smartGoal: "",
          audience: "",
          visualTheme: "Midnight Gold",
          bio: "",
          platforms: [],
          updatedAt: now,
          history: [],
          ...profile,
          ...patch,
        };
        next.updatedAt = now;
        next.history = [...(profile?.history || []), { at: now, note: "Profile updated" }].slice(-12);
        await saveProfileDoc(user.id, next);
        setProfile(next);
        return null;
      },
      async addPlan(plan) {
        if (!user) return "Sign in first.";
        const sameDay = plans.filter((p) => p.platform === plan.platform && p.date === plan.date).length;
        const blocked = planError(plan.platform, plan.caption, sameDay);
        if (blocked) return blocked;
        const row: ContentPlan = {
          ...plan,
          id: uid("plan"),
          userId: user.id,
          reminderFired: false,
          createdAt: new Date().toISOString(),
        };
        const notes: AppNotification[] = [];
        if (plan.reminder) {
          const dueNow = isPlanDue(row);
          notes.push({
            id: uid("n"),
            userId: user.id,
            title: dueNow ? `Time to post · ${plan.platform}` : `Reminder set · ${plan.platform}`,
            body: dueNow
              ? `Copy your caption into ${plan.platform} now: ${plan.caption || "(no caption)"}`
              : `Phone alert is set for ${plan.time} on ${plan.date}, even if this app is closed.`,
            createdAt: new Date().toISOString(),
            read: false,
            kind: dueNow ? "due" : "reminder",
            planId: row.id,
          });
          if (dueNow) row.reminderFired = true;
        }
        await addPlanDoc(user.id, row);
        await Promise.all(notes.map((n) => addNoteDoc(user.id, n)));
        if (plan.reminder) await schedulePlanReminder(row);
        setPlans((rows) => [row, ...rows]);
        setNotifications((rows) => [...notes, ...rows]);
        return null;
      },
      async removePlan(id) {
        if (!user) return;
        await cancelPlanReminder(id);
        await removePlanDoc(user.id, id);
        setPlans((rows) => rows.filter((p) => p.id !== id));
      },
      async addMetric(m) {
        if (!user) return "Sign in first.";
        const errors = validateMetrics(m);
        if (errors.length) return errors[0];
        const row: PerformanceMetric = {
          ...m,
          id: uid("metric"),
          userId: user.id,
          engagementRate: engagementRate(m.likes, m.comments, m.shares, m.reach),
        };
        const prevSum = metrics.reduce((n, x) => n + (x.followerChange || 0), 0);
        const nextSum = prevSum + (m.followerChange || 0);
        const prevPct = goalProgress(profile?.smartGoal || "", prevSum).pct;
        const nextPct = goalProgress(profile?.smartGoal || "", nextSum).pct;
        const hits = goalMarksHit(prevPct, nextPct).map((mark) => ({
          id: uid("g"),
          userId: user.id,
          title: mark === 100 ? "Goal reached" : `Goal ${mark}%`,
          body:
            mark === 100
              ? "The follower numbers you typed reached your goal. Set a new goal in Your brand."
              : `You are ${mark}% of the way to your goal from the numbers you typed.`,
          createdAt: new Date().toISOString(),
          read: false,
          kind: "goal" as const,
        }));
        await addMetricDoc(user.id, row);
        await Promise.all(hits.map((n) => addNoteDoc(user.id, n)));
        if (hits.length) await pingNow(hits[0].title, hits[0].body);
        setMetrics((rows) => [row, ...rows]);
        setNotifications((rows) => [...hits, ...rows]);
        return null;
      },
      async generateAI() {
        if (!user) return "Sign in first.";
        if (!aiReady(profile)) return "Add at least 3 brand fields first: what you do, one goal, and who you help.";
        const latest = [...metrics].sort((a, b) => b.date.localeCompare(a.date))[0];
        const er = latest?.engagementRate || 0;
        let source: "gemini" | "local-engine" = "local-engine";
        let rows = localRecommendations(profile!, er);
        if (geminiReady()) {
          try {
            rows = await writeTips(profile!, er);
            source = "gemini";
          } catch {
            source = "local-engine";
          }
        }
        const made = rows.map((r) => ({
          id: uid("rec"),
          userId: user.id,
          createdAt: new Date().toISOString(),
          source,
          title: r.title,
          body: r.body,
          why: r.why,
        }));
        const tipNote: AppNotification = {
          id: uid("n"),
          userId: user.id,
          title: "New tips are ready",
          body: "Open Tips to see how to grow from your brand and last score.",
          createdAt: new Date().toISOString(),
          read: false,
          kind: "tip",
        };
        await addRecDocs(user.id, made);
        await addNoteDoc(user.id, tipNote);
        setRecs((rows) => [...made, ...rows]);
        setNotifications((rows) => [tipNote, ...rows]);
        return null;
      },
      async markRead(id) {
        if (!user) return;
        await markNote(user.id, id);
        setNotifications((rows) => rows.map((n) => (n.id === id ? { ...n, read: true } : n)));
      },
      async markAllRead() {
        if (!user) return;
        await markAllNotes(user.id, notifications);
        setNotifications((rows) => rows.map((n) => ({ ...n, read: true })));
      },
      async finishOnboarding() {
        if (!user) return;
        await setOnboarded(user.id);
        setOnboardedFlag(true);
      },
      async disableAccount(uid) {
        if (!user) return "Sign in first.";
        try {
          await disableUser(uid, user.id);
          setUsers(await listDirectory());
          return null;
        } catch (err) {
          return err instanceof Error ? err.message : "Could not disable that account.";
        }
      },
    };
  }, [ready, user, profile, plans, metrics, recs, notifications, authLogs, users, onboarded]);

  if (!ready) return null;
  return <C.Provider value={value}>{children}</C.Provider>;
}
