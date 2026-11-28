import React from "react";
import { Btn, Card, Mute, NoticeBar, Screen } from "../ui";
import { useApp } from "../store/AppStore";

export function MoreScreen({ navigation }: any) {
  const { logout, notifications, markRead } = useApp();
  const unread = notifications.filter((n) => !n.read);
  const banner = unread.find((n) => n.kind === "due") || unread[0];
  const go = (name: string) => (navigation.getParent() ?? navigation).navigate(name);
  return (
    <Screen kicker="More" title="Tips and help">
      {banner ? (
        <NoticeBar
          title={banner.title}
          body={banner.body}
          onOpen={() => go("Alerts")}
          onDismiss={() => markRead(banner.id)}
        />
      ) : null}
      <Mute>Tips, goal, reminders, and help live here so the bottom bar stays short.</Mute>
      <Card>
        <Btn title="Tips — how to grow" onPress={() => go("AI")} />
        <Btn title="Your goal" onPress={() => go("Goals")} />
        <Btn title={unread.length ? `Reminders (${unread.length} new)` : "Reminders"} onPress={() => go("Alerts")} />
        <Btn ghost title="How to use" onPress={() => go("Help")} />
        <Btn ghost title="Sign out" onPress={logout} />
      </Card>
    </Screen>
  );
}
