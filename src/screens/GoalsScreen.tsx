import React from "react";
import { Text } from "react-native";
import { Bar, Card, Empty, Mute, Screen } from "../ui";
import { useApp } from "../store/AppStore";
import { goalProgress } from "../domain/rules";
import { colors } from "../theme";

export function GoalsScreen() {
  const { profile, metrics } = useApp();
  const sum = metrics.reduce((n, m) => n + (m.followerChange || 0), 0);
  const g = goalProgress(profile?.smartGoal || "", sum);

  return (
    <Screen kicker="Growth" title="Your goal">
      <Mute>This compares the follower numbers you typed in Stats with the number in your goal. We do not read Instagram.</Mute>
      <Card>
        <Text style={{ color: colors.cream, fontWeight: "700", marginBottom: 8 }}>
          {profile?.smartGoal || "Add one clear goal in Your brand."}
        </Text>
        {g.target ? (
          <>
            <Text style={{ color: colors.gold2, fontSize: 28, fontWeight: "700" }}>{g.pct}%</Text>
            <Bar pct={g.pct} />
            <Mute>
              {g.current} of {g.target} from the follower changes you typed.
            </Mute>
          </>
        ) : (
          <Mute>Write a number in your goal, like “1,200 followers in 90 days”, so we can show a bar.</Mute>
        )}
      </Card>
      {metrics.length === 0 ? <Empty>No Stats yet. Type likes and follower change after you post.</Empty> : null}
    </Screen>
  );
}
