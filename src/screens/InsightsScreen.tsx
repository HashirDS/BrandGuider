import React, { useState } from "react";
import { Text } from "react-native";
import { Btn, Card, Empty, Err, Mute, Screen } from "../ui";
import { useApp } from "../store/AppStore";
import { aiReady, GROWTH_HELP } from "../domain/rules";
import { colors } from "../theme";

export function InsightsScreen() {
  const { profile, recs, generateAI, geminiOn } = useApp();
  const [err, setErr] = useState<string | null>(null);
  const ready = aiReady(profile);

  return (
    <Screen kicker="Advice" title="Tips">
      <Mute>
        This is the special part of Brand Guider. Instagram will not look at your written goal. ChatGPT does not know your last score unless you paste it. Here, tips are built from the brand and numbers already in the app.
      </Mute>
      <Mute>
        They use what you typed — niche, goal, who you help, and your last score.
        {geminiOn ? " Gemini writes extra tips. If Gemini is busy, the local tips still show." : ""}
        They do not log in to Instagram and they do not post for you.
      </Mute>

      <Text style={{ color: colors.cream, fontWeight: "700", marginBottom: 8 }}>How this helps you grow</Text>
      {GROWTH_HELP.map((h) => (
        <Card key={h.title}>
          <Text style={{ color: colors.gold2, fontWeight: "700" }}>{h.title}</Text>
          <Mute>{h.body}</Mute>
          <Mute>{h.why}</Mute>
        </Card>
      ))}

      <Btn
        title={ready ? (geminiOn ? "Get my tips (AI)" : "Get my tips") : "Finish your brand first"}
        onPress={async () => setErr(await generateAI())}
      />
      <Err>{err}</Err>
      {recs.length === 0 ? <Empty>No personal tips yet. Save three brand fields, then tap Get my tips.</Empty> : null}
      {recs.map((r) => (
        <Card key={r.id}>
          <Text style={{ color: colors.gold2 }}>{r.title}{r.source === "gemini" ? " · AI" : ""}</Text>
          <Mute>{r.body}</Mute>
          {r.why ? <Text style={{ color: colors.cream, lineHeight: 20 }}>{r.why}</Text> : null}
        </Card>
      ))}
    </Screen>
  );
}
