import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Bar, Btn, Card, Mute, NoticeBar, Screen } from "../ui";
import { useApp } from "../store/AppStore";
import { brandElementCount, goalProgress, GROWTH_HELP, nextStep } from "../domain/rules";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";
import { FadeUp, KenBurns, PressCard } from "../motion";

const SLIDES = [
  { title: "Your brand", copy: "What you do, one goal, who you help.", img: require("../../assets/photos/brand.jpg"), go: "Brand" },
  { title: "Plan a post", copy: "Write the caption. You post it yourself.", img: require("../../assets/photos/plan.jpg"), go: "Plan" },
  { title: "Add numbers", copy: "Type likes, comments, and reach.", img: require("../../assets/photos/stats.jpg"), go: "Stats" },
  { title: "Tips", copy: "Simple advice after three brand fields.", img: require("../../assets/photos/tips.jpg"), go: "More" },
];

export function DashboardScreen({ navigation }: any) {
  const { user, profile, metrics, plans, recs, logout, notifications, markRead } = useApp();
  const unread = [...notifications].filter((n) => !n.read).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const banner = unread.find((n) => n.kind === "due") || unread[0];
  const [slide, setSlide] = useState(0);
  const latest = [...metrics].sort((a, b) => b.date.localeCompare(a.date))[0];
  const first = user?.name.split(" ")[0] || "there";
  const filled = brandElementCount(profile);
  const hint = nextStep(profile, plans.length, metrics.length);
  const sum = metrics.reduce((n, m) => n + (m.followerChange || 0), 0);
  const g = goalProgress(profile?.smartGoal || "", sum);

  useEffect(() => {
    const t = setInterval(() => setSlide((i) => (i + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          accessibilityRole="button"
          onPress={() => (navigation.getParent() ?? navigation).navigate("Alerts")}
          style={{ marginRight: 14 }}
        >
          <Ionicons name={unread.length ? "notifications" : "notifications-outline"} size={22} color={colors.gold2} />
        </Pressable>
      ),
    });
  }, [navigation, unread.length]);

  const current = SLIDES[slide];

  return (
    <Screen>
      {banner ? (
        <NoticeBar
          title={banner.title}
          body={banner.body}
          onOpen={() => (navigation.getParent() ?? navigation).navigate("Alerts")}
          onDismiss={() => markRead(banner.id)}
        />
      ) : null}
      <FadeUp>
        <View style={styles.heroWrap}>
          <KenBurns source={current.img} height={220} />
          <View style={styles.heroShade} />
          <Pressable accessibilityRole="button" onPress={() => navigation.navigate(current.go)} style={styles.heroCopy}>
            <Text style={styles.kicker}>Brand Guider</Text>
            <Text style={styles.hello}>Hello, {first}.</Text>
            <Text style={styles.lede}>{current.title} — {current.copy}</Text>
          </Pressable>
        </View>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => (
            <Pressable key={s.title} accessibilityRole="button" onPress={() => setSlide(i)} style={[styles.dot, i === slide && styles.dotOn]} />
          ))}
        </View>
      </FadeUp>

      <Card>
        <Text style={styles.tileTitle}>Next step</Text>
        <Mute>{hint}</Mute>
      </Card>

      <Card>
        <Text style={styles.stat}>{latest ? `${latest.engagementRate}%` : "—"}</Text>
        <Mute>Last score from numbers you typed. Score = (likes + comments + shares) ÷ reach × 100</Mute>
        <Text style={{ color: colors.cream }}>
          {profile?.niche || "Add your niche"} · {profile?.smartGoal || "Add one clear goal"}
        </Text>
        <Text style={styles.meta}>Brand fields {filled}/5</Text>
        {g.target ? (
          <>
            <Bar pct={g.pct} />
            <Mute>Goal progress {g.pct}%</Mute>
          </>
        ) : null}
      </Card>

      <Card>
        <Text style={styles.tileTitle}>Why this app (not Instagram, not ChatGPT)</Text>
        <Mute>
          Instagram only shows likes. ChatGPT only writes text. Brand Guider joins your brand, your plan, the likes you type, and the next step toward your goal — on one phone, with no Instagram login.
        </Mute>
        <Text style={{ color: colors.gold2, fontSize: 13, lineHeight: 20 }}>
          Special feature: tips after 3 brand fields, built from YOUR last score and YOUR goal.
        </Text>
      </Card>

      <Text style={styles.section}>How tips help you grow</Text>
      <Mute>Tips look at your brand, your last score, and your goal, then tell you the next small step. They do not post for you.</Mute>
      {GROWTH_HELP.map((h) => (
        <Card key={h.title}>
          <Text style={styles.tileTitle}>{h.title}</Text>
          <Mute>{h.body}</Mute>
          <Text style={{ color: colors.gold2, fontSize: 12, lineHeight: 18 }}>{h.why}</Text>
        </Card>
      ))}

      <View style={styles.grid}>
        {SLIDES.map((t, i) => (
          <FadeUp key={t.title} delay={80 + i * 40} style={styles.tile}>
            <PressCard onPress={() => navigation.navigate(t.go)}>
              <View style={styles.tileCard}>
                <KenBurns source={t.img} height={96} />
                <View style={{ padding: 12 }}>
                  <Text style={styles.tileTitle}>{t.title}</Text>
                  <Text style={styles.tileCopy}>{t.copy}</Text>
                </View>
              </View>
            </PressCard>
          </FadeUp>
        ))}
      </View>

      <Card>
        <Text style={styles.tileTitle}>Please know</Text>
        <Mute>
          You still open Instagram or LinkedIn yourself, paste the caption, and type the likes here later. This app does not post, does not make posters, and does not do SEO.
        </Mute>
      </Card>

      <Card>
        <Text style={styles.tileTitle}>Latest tip</Text>
        <Mute>{recs[0]?.body || "Add niche, goal, and who you help. Then open Tips."}</Mute>
        <Btn title="Open tips" onPress={() => (navigation.getParent() ?? navigation).navigate("AI")} />
      </Card>
      <Btn ghost title="Your goal" onPress={() => (navigation.getParent() ?? navigation).navigate("Goals")} />
      <Btn ghost title="Reminders" onPress={() => (navigation.getParent() ?? navigation).navigate("Alerts")} />
      <Btn ghost title="Help" onPress={() => (navigation.getParent() ?? navigation).navigate("Help")} />
      <Btn ghost title="Sign out" onPress={logout} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroWrap: { marginBottom: 10, borderRadius: 22, overflow: "hidden" },
  heroShade: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: "rgba(7,17,28,0.38)" },
  heroCopy: { position: "absolute", left: 16, right: 16, bottom: 16 },
  kicker: { color: colors.gold2, letterSpacing: 1.6, fontSize: 11, textTransform: "uppercase", marginBottom: 4 },
  hello: { color: colors.cream, fontSize: 32, fontWeight: "700" },
  lede: { color: "#E6DCCB", marginTop: 6, lineHeight: 20 },
  dots: { flexDirection: "row", marginBottom: 14 },
  dot: { width: 8, height: 8, borderRadius: 8, backgroundColor: colors.line, marginRight: 6 },
  dotOn: { backgroundColor: colors.gold, width: 18 },
  stat: { color: colors.gold2, fontSize: 34, fontWeight: "700" },
  meta: { color: colors.mute, marginTop: 8 },
  section: { color: colors.cream, fontSize: 20, fontWeight: "700", marginBottom: 6, marginTop: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  tile: { width: "48%", marginBottom: 12 },
  tileCard: { backgroundColor: colors.card, borderColor: colors.line, borderWidth: 1, borderRadius: 18, overflow: "hidden" },
  tileTitle: { color: colors.cream, fontWeight: "700", marginBottom: 4 },
  tileCopy: { color: colors.mute, fontSize: 12, lineHeight: 17 },
});
