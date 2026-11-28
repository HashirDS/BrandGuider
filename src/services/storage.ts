import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "brand-guider.v3";

export type DB = {
  users: any[];
  sessionUserId: string | null;
  profiles: any[];
  plans: any[];
  metrics: any[];
  recs: any[];
  notifications: any[];
  authLogs: any[];
  onboardedIds: string[];
};

const empty = (): DB => ({
  users: [],
  sessionUserId: null,
  profiles: [],
  plans: [],
  metrics: [],
  recs: [],
  notifications: [],
  authLogs: [],
  onboardedIds: [],
});

export async function loadDB(): Promise<DB> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? { ...empty(), ...JSON.parse(raw) } : empty();
}

export async function saveDB(db: DB) {
  await AsyncStorage.setItem(KEY, JSON.stringify(db));
}

export function uid(prefix = "id") {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 9999)}`;
}
