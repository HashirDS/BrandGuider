import React, { useMemo, useState } from "react";
import { Text } from "react-native";
import { Btn, Card, Chips, Empty, Err, Field, Label, Mute, NoticeBar, Screen } from "../ui";
import { useApp } from "../store/AppStore";
import { isPlanDue, platformLimit } from "../domain/rules";
import { writeCaption, writeHashtags } from "../services/gemini";
import { colors } from "../theme";

const PLATFORMS = ["Instagram", "LinkedIn", "Twitter"] as const;

export function PlannerScreen() {
  const { plans, addPlan, removePlan, notifications, markRead, profile, geminiOn } = useApp();
  const [busy, setBusy] = useState(false);
  const [wantReminder, setWantReminder] = useState("Yes");
  const [platform, setPlatform] = useState<"Instagram" | "LinkedIn" | "Twitter">("LinkedIn");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("18:00");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const limit = platformLimit(platform);

  const grouped = useMemo(() => {
    const map: Record<string, typeof plans> = {};
    [...plans]
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
      .forEach((p) => {
        map[p.date] = map[p.date] || [];
        map[p.date].push(p);
      });
    return Object.entries(map);
  }, [plans]);

  const dueNote = [...notifications].filter((n) => !n.read && n.kind === "due").sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

  return (
    <Screen kicker="Calendar" title="Plan a post">
      {dueNote ? (
        <NoticeBar title={dueNote.title} body={dueNote.body} onOpen={() => {}} onDismiss={() => markRead(dueNote.id)} />
      ) : null}
      <Mute>Write the caption, or tap Write with AI. Copy it into Instagram or LinkedIn when you post. This app does not press Share for you.</Mute>
      <Card>
        <Label>App</Label>
        <Chips options={[...PLATFORMS]} value={platform} onPick={(v) => setPlatform(v as any)} />
        <Mute>
          {platform}: up to {limit.posts} posts a day · {limit.caption} letters in the caption.
        </Mute>
        <Field label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
        <Field label="Time" value={time} onChangeText={setTime} />
        <Field label="Caption" value={caption} onChangeText={setCaption} placeholder="Write what you will post" multiline />
        <Text style={{ color: colors.mute, marginBottom: 8 }}>
          {caption.length} / {limit.caption}
        </Text>
        {geminiOn ? (
          <Btn
            ghost
            title={busy ? "Writing…" : "Write with AI"}
            onPress={async () => {
              setBusy(true);
              setErr(null);
              try {
                setCaption(await writeCaption(profile, platform, limit.caption));
              } catch (e) {
                setErr(e instanceof Error ? e.message : "AI could not write that.");
              }
              setBusy(false);
            }}
          />
        ) : null}
        <Field label="Hashtags (optional)" value={hashtags} onChangeText={setHashtags} />
        {geminiOn ? (
          <Btn
            ghost
            title={busy ? "Suggesting…" : "Suggest hashtags"}
            onPress={async () => {
              setBusy(true);
              setErr(null);
              try {
                setHashtags(await writeHashtags(profile, platform));
              } catch (e) {
                setErr(e instanceof Error ? e.message : "AI could not suggest tags.");
              }
              setBusy(false);
            }}
          />
        ) : null}
        <Label>Remind me in this app</Label>
        <Chips options={["Yes", "No"]} value={wantReminder} onPick={setWantReminder} />
        <Mute>
          {wantReminder === "Yes"
            ? "A phone alert is set for this date and time, even if Brand Guider is closed. Allow notifications when the phone asks."
            : "No reminder. You can still find the post on this calendar."}
        </Mute>
        <Err>{err}</Err>
        <Btn
          title={wantReminder === "Yes" ? "Save and remind me" : "Save post"}
          onPress={async () => {
            const fail = await addPlan({ platform, date, time, caption, hashtags, reminder: wantReminder === "Yes" });
            setErr(fail);
            if (!fail) setCaption("");
          }}
        />
      </Card>

      <Text style={{ color: colors.cream, fontWeight: "700", marginBottom: 8 }}>Your calendar</Text>
      {grouped.length === 0 ? <Empty>No posts saved yet.</Empty> : null}
      {grouped.map(([day, rows]) => (
        <Card key={day}>
          <Text style={{ color: colors.gold2, fontWeight: "700", marginBottom: 8 }}>{day}</Text>
          {rows.map((p) => (
            <Card key={p.id}>
              <Text style={{ color: colors.cream }}>
                {p.time} · {p.platform}
                {p.reminder ? (p.reminderFired || isPlanDue(p) ? " · due notice sent" : " · reminder on") : ""}
              </Text>
              <Mute>
                {p.caption || "(no caption)"} {p.hashtags}
              </Mute>
              <Btn ghost title="Remove" onPress={() => removePlan(p.id)} />
            </Card>
          ))}
        </Card>
      ))}
    </Screen>
  );
}
