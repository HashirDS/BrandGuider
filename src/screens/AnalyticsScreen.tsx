import React, { useState } from "react";
import { Text, View } from "react-native";
import { Btn, Card, Chips, Empty, Err, Field, Label, Mute, Screen } from "../ui";
import { useApp } from "../store/AppStore";
import { engagementRate } from "../domain/rules";
import { colors } from "../theme";

const PLATFORMS = ["Instagram", "LinkedIn", "Twitter"];

export function AnalyticsScreen() {
  const { metrics, addMetric } = useApp();
  const [platform, setPlatform] = useState("LinkedIn");
  const [likes, setLikes] = useState("");
  const [comments, setComments] = useState("");
  const [shares, setShares] = useState("");
  const [reach, setReach] = useState("");
  const [followers, setFollowers] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const preview = engagementRate(+likes || 0, +comments || 0, +shares || 0, +reach || 0);
  const chart = metrics.slice(-6);
  const maxEr = Math.max(1, ...chart.map((m) => m.engagementRate));

  return (
    <Screen kicker="Numbers" title="How it did">
      <Mute>Type the numbers you see on the post. The app does not pull them from Instagram or LinkedIn.</Mute>
      <Card>
        <Text style={{ color: colors.gold2, fontSize: 26 }}>{preview}%</Text>
        <Mute>Score = (likes + comments + shares) ÷ reach × 100</Mute>
        <Label>App</Label>
        <Chips options={PLATFORMS} value={platform} onPick={setPlatform} />
        <Field label="Likes" value={likes} onChangeText={setLikes} keyboardType="numeric" />
        <Field label="Comments" value={comments} onChangeText={setComments} keyboardType="numeric" />
        <Field label="Shares" value={shares} onChangeText={setShares} keyboardType="numeric" />
        <Field label="Reach (how many people saw it)" value={reach} onChangeText={setReach} keyboardType="numeric" />
        <Field label="Follower change" value={followers} onChangeText={setFollowers} keyboardType="numeric" />
        <Err>{err}</Err>
        <Btn
          title="Save numbers"
          onPress={async () => {
            const fail = await addMetric({
              date: new Date().toISOString().slice(0, 10),
              platform,
              likes: +likes || 0,
              comments: +comments || 0,
              shares: +shares || 0,
              reach: +reach || 0,
              followerChange: +followers || 0,
            });
            setErr(fail);
          }}
        />
      </Card>

      {chart.length ? (
        <Card>
          <Text style={{ color: colors.cream, fontWeight: "700", marginBottom: 8 }}>Recent scores</Text>
          <View style={{ flexDirection: "row", alignItems: "flex-end", height: 120, gap: 8 }}>
            {chart.map((m) => (
              <View key={m.id} style={{ flex: 1, alignItems: "center" }}>
                <View
                  style={{
                    width: "100%",
                    height: Math.max(8, (m.engagementRate / maxEr) * 100),
                    backgroundColor: colors.gold,
                    borderRadius: 8,
                  }}
                />
                <Text style={{ color: colors.mute, fontSize: 10, marginTop: 4 }}>{m.engagementRate}</Text>
              </View>
            ))}
          </View>
        </Card>
      ) : (
        <Empty>No numbers saved yet.</Empty>
      )}

      {metrics
        .slice()
        .reverse()
        .map((m) => (
          <Card key={m.id}>
            <Text style={{ color: colors.cream }}>
              {m.date} · {m.platform} · {m.engagementRate}%
            </Text>
            <Mute>
              Likes {m.likes} · Comments {m.comments} · Shares {m.shares} · Reach {m.reach} · Followers {m.followerChange}
            </Mute>
          </Card>
        ))}
    </Screen>
  );
}
