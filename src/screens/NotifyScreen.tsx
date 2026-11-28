import React from "react";
import { Text } from "react-native";
import { Btn, Card, Empty, Mute, Screen } from "../ui";
import { useApp } from "../store/AppStore";
import { colors } from "../theme";

export function NotifyScreen() {
  const { notifications, markRead, markAllRead, plans } = useApp();
  const upcoming = plans.filter((p) => p.reminder && !p.reminderFired);
  const list = [...notifications].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const unread = list.filter((n) => !n.read);

  return (
    <Screen kicker="Inbox" title="Reminders">
      <Mute>
        New notices show as a gold bar on Home. A planned reminder also pops on the phone when the time comes, even if this app is closed. Allow alerts once. Computer web cannot show phone alerts.
      </Mute>
      {unread.length ? <Btn title={`Mark all read (${unread.length})`} onPress={markAllRead} /> : null}

      {upcoming.length ? (
        <Card>
          <Text style={{ color: colors.cream, fontWeight: "700", marginBottom: 6 }}>Coming up</Text>
          {upcoming.map((p) => (
            <Mute key={p.id}>
              {p.platform} · {p.date} {p.time} — reminder is on
            </Mute>
          ))}
        </Card>
      ) : null}

      {list.length === 0 ? <Empty>No notices yet. Save a post with a reminder on Plan.</Empty> : null}
      {list.map((n) => (
        <Card key={n.id}>
          <Text style={{ color: n.read ? colors.mute : colors.gold2, fontWeight: "700" }}>
            {n.kind === "due" ? "Now" : n.kind === "goal" ? "Goal" : n.kind === "tip" ? "Tips" : "Notice"} · {n.title}
          </Text>
          <Mute>{n.body}</Mute>
          {!n.read ? (
            <Btn title="Mark read" onPress={() => markRead(n.id)} />
          ) : (
            <Text style={{ color: colors.teal }}>Read</Text>
          )}
        </Card>
      ))}
    </Screen>
  );
}
