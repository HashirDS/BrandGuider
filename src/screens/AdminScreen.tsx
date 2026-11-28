import React, { useState } from "react";
import { Text } from "react-native";
import { Btn, Card, Empty, Err, Mute, Screen } from "../ui";
import { useApp } from "../store/AppStore";
import { colors } from "../theme";
import { loadBundle, readAccountSnapshot, isListedAdmin } from "../services/cloud";
import { BrandProfile, ContentPlan, PerformanceMetric, User } from "../domain/types";

type Opened = {
  user: User | null;
  profile: BrandProfile | null;
  plans: ContentPlan[];
  metrics: PerformanceMetric[];
};

export function AdminScreen() {
  const { user, users, authLogs, logout, disableAccount } = useApp();
  const [opened, setOpened] = useState<Opened | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const active = users.filter((row) => !row.disabled);
  const disabled = users.filter((row) => row.disabled);
  const readable = active.filter((row) => (row.metricCount ?? -1) >= 0);
  const blocked = active.length > 0 && readable.length === 0;
  const metricTotal = readable.reduce((sum, row) => sum + (row.metricCount || 0), 0);
  const tipTotal = readable.reduce((sum, row) => sum + (row.tipCount || 0), 0);

  const open = async (uid: string) => {
    setErr(null);
    setBusy(true);
    try {
      const bundle = await loadBundle(uid);
      const fromLive = bundle.profile || bundle.plans.length || bundle.metrics.length;
      if (fromLive) {
        setOpened({ user: bundle.user, profile: bundle.profile, plans: bundle.plans, metrics: bundle.metrics });
        setBusy(false);
        return;
      }
    } catch {
      /* rules may only allow the shared copy on the account */
    }
    try {
      const saved = await readAccountSnapshot(uid);
      setOpened(saved);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not open that account.");
    }
    setBusy(false);
  };

  const disable = async (uid: string) => {
    setErr(null);
    const fail = await disableAccount(uid);
    setErr(fail);
    if (!fail && opened?.user?.id === uid) setOpened(null);
  };

  if (opened) {
    const who = opened.user;
    return (
      <Screen kicker="Admin" title={who?.name || "Account"}>
        <Mute>{who?.email}</Mute>
        <Btn ghost title="Back to accounts" onPress={() => setOpened(null)} />
        <Card>
          <Text style={{ color: colors.cream, fontWeight: "700" }}>Brand</Text>
          {opened.profile ? (
            <>
              <Mute>{opened.profile.niche || "No niche"}</Mute>
              <Mute>{opened.profile.smartGoal || "No goal"}</Mute>
              <Mute>{opened.profile.audience || "No audience"}</Mute>
              <Mute>{opened.profile.bio || "No bio"}</Mute>
              <Mute>{(opened.profile.platforms || []).join(", ") || "No platforms"}</Mute>
            </>
          ) : (
            <Empty>No brand saved.</Empty>
          )}
        </Card>
        <Text style={{ color: colors.cream, fontWeight: "700", marginBottom: 8 }}>Posts</Text>
        {opened.plans.length === 0 ? <Empty>No posts.</Empty> : null}
        {opened.plans.map((plan) => (
          <Card key={plan.id}>
            <Text style={{ color: colors.cream }}>
              {plan.date} {plan.time} · {plan.platform}
            </Text>
            <Mute>{plan.caption || "(no caption)"}</Mute>
          </Card>
        ))}
        <Text style={{ color: colors.cream, fontWeight: "700", marginBottom: 8 }}>Stats</Text>
        {opened.metrics.length === 0 ? <Empty>No numbers.</Empty> : null}
        {opened.metrics.map((row) => (
          <Card key={row.id}>
            <Text style={{ color: colors.cream }}>
              {row.date} · {row.platform} · {row.engagementRate}%
            </Text>
            <Mute>
              Likes {row.likes} · Comments {row.comments} · Shares {row.shares} · Reach {row.reach} · Followers {row.followerChange}
            </Mute>
          </Card>
        ))}
      </Screen>
    );
  }

  return (
    <Screen kicker="Admin" title="Accounts">
      <Mute>People using the app, their saved brand, posts, and numbers, and recent sign-ins.</Mute>
      <Btn ghost title="Sign out" onPress={logout} />
      <Err>{err}</Err>
      <Card>
        <Text style={{ color: colors.gold2, fontSize: 22 }}>{active.length} accounts</Text>
        <Mute>
          {blocked ? "Other people's numbers are not readable yet." : `${metricTotal} number rows · ${tipTotal} tips`} · {authLogs.length} sign-in events
        </Mute>
      </Card>
      {active.map((row) => {
        const locked = row.role === "admin" || row.id === user?.id || isListedAdmin(row.email);
        return (
          <Card key={row.id}>
            <Text style={{ color: colors.cream }}>{row.name || "Account"}</Text>
            <Mute>
              {row.email} · {row.role === "admin" || isListedAdmin(row.email) ? "admin" : "user"}
              {(row.planCount ?? 0) >= 0 ? ` · ${row.planCount} posts · ${row.metricCount} numbers · ${row.tipCount} tips` : ""}
            </Mute>
            <Btn title={busy ? "Opening…" : "Open brand and stats"} onPress={() => open(row.id)} />
            {locked ? null : <Btn ghost title="Disable account" onPress={() => disable(row.id)} />}
          </Card>
        );
      })}
      {disabled.length ? (
        <Card>
          <Text style={{ color: colors.cream, fontWeight: "700" }}>Disabled</Text>
          {disabled.map((row) => (
            <Mute key={row.id}>
              {row.name || "Account"} · {row.email}
            </Mute>
          ))}
        </Card>
      ) : null}
      {authLogs
        .slice(-8)
        .reverse()
        .map((log) => (
          <Mute key={log.id}>
            {String(log.at || "").slice(11, 16)} · {log.email} · {log.ok ? "ok" : "fail"} · {log.note}
          </Mute>
        ))}
    </Screen>
  );
}
