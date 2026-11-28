import { Platform } from "react-native";
import type { ContentPlan } from "../domain/types";

function native() {
  return Platform.OS === "ios" || Platform.OS === "android";
}

export async function prepareNotifications() {
  if (!native()) return false;
  const Notifications = require("expo-notifications") as typeof import("expo-notifications");
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("reminders", {
      name: "Post reminders",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }
  const current = await Notifications.getPermissionsAsync();
  let status = current.status;
  if (status !== "granted") {
    const asked = await Notifications.requestPermissionsAsync();
    status = asked.status;
  }
  return status === "granted";
}

function when(plan: ContentPlan) {
  const stamp = `${plan.date}T${plan.time || "09:00"}:00`;
  const at = new Date(stamp);
  return Number.isNaN(at.getTime()) ? null : at;
}

export function reminderId(planId: string) {
  return `plan-${planId}`;
}

export async function schedulePlanReminder(plan: ContentPlan) {
  if (!native() || !plan.reminder) return;
  const Notifications = require("expo-notifications") as typeof import("expo-notifications");
  const at = when(plan);
  if (!at) return;
  await Notifications.cancelScheduledNotificationAsync(reminderId(plan.id)).catch(() => undefined);
  const body = `Copy your caption into ${plan.platform}: ${plan.caption || "(no caption)"}`;
  const content = {
    title: `Time to post · ${plan.platform}`,
    body,
    sound: true as const,
  };
  const now = Date.now();
  if (at.getTime() <= now + 2000) {
    await Notifications.scheduleNotificationAsync({
      identifier: reminderId(plan.id),
      content,
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 2, channelId: "reminders" },
    });
    return;
  }
  await Notifications.scheduleNotificationAsync({
    identifier: reminderId(plan.id),
    content,
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: "reminders" },
  });
}

export async function cancelPlanReminder(planId: string) {
  if (!native()) return;
  const Notifications = require("expo-notifications") as typeof import("expo-notifications");
  await Notifications.cancelScheduledNotificationAsync(reminderId(planId)).catch(() => undefined);
}

export async function pingNow(title: string, body: string) {
  if (!native()) return;
  const Notifications = require("expo-notifications") as typeof import("expo-notifications");
  await Notifications.scheduleNotificationAsync({
    content: { title, body, sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 1, channelId: "reminders" },
  });
}

export async function syncPlanReminders(plans: ContentPlan[]) {
  if (!native()) return;
  const ok = await prepareNotifications();
  if (!ok) return;
  for (const plan of plans) {
    if (plan.reminder && !plan.reminderFired) await schedulePlanReminder(plan);
  }
}
