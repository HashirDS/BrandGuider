import React, { useState } from "react";
import { Text, View } from "react-native";
import { Btn, Card, Mute, Screen } from "../ui";
import { useApp } from "../store/AppStore";
import { FadeUp, KenBurns } from "../motion";
import { colors } from "../theme";

const STEPS = [
  {
    kicker: "1 of 4",
    title: "Why this app",
    body: "Instagram shows likes. ChatGPT writes text. Big apps post for companies. A student still asks: who am I, what do I post next, and did it help my goal? Brand Guider answers that in one place.",
    img: require("../../assets/photos/auth.jpg"),
  },
  {
    kicker: "2 of 4",
    title: "The special feature",
    body: "Tips are tied to YOU. After three brand fields, the next step uses your niche, your goal, and your last score — not a random caption, and not an Instagram login.",
    img: require("../../assets/photos/brand.jpg"),
  },
  {
    kicker: "3 of 4",
    title: "How you use it",
    body: "Write who you are. Plan a post. You post it yourself. Type the likes. Then get the next small step toward your number (like 1,200 followers).",
    img: require("../../assets/photos/plan.jpg"),
  },
  {
    kicker: "4 of 4",
    title: "What it does not do",
    body: "It does not log in to Instagram or LinkedIn. It does not post for you. It does not pull likes by itself. It does not make posters, videos, or SEO.",
    img: require("../../assets/photos/tips.jpg"),
  },
];

export function OnboardingScreen() {
  const { finishOnboarding } = useApp();
  const [i, setI] = useState(0);
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  return (
    <Screen>
      <FadeUp>
        <View style={{ marginBottom: 16, borderRadius: 22, overflow: "hidden" }}>
          <KenBurns source={step.img} height={180} />
        </View>
        <Text style={{ color: colors.gold, letterSpacing: 2, fontSize: 11, textTransform: "uppercase" }}>{step.kicker}</Text>
        <Text style={{ color: colors.cream, fontSize: 28, fontWeight: "700", marginBottom: 8 }}>{step.title}</Text>
        <Mute>{step.body}</Mute>
      </FadeUp>
      <Card>
        <Mute>Use it in this order: Your brand → Plan a post → Stats → Tips.</Mute>
        {last ? (
          <Btn title="Start" onPress={finishOnboarding} />
        ) : (
          <Btn title="Next" onPress={() => setI(i + 1)} />
        )}
        <Btn ghost title="Skip" onPress={finishOnboarding} />
      </Card>
    </Screen>
  );
}
