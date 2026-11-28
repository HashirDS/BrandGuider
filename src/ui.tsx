import React from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { colors, space } from "./theme";

export function Screen({ children, title, kicker }: { children: React.ReactNode; title?: string; kicker?: string }) {
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.pad} keyboardShouldPersistTaps="handled">
        {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
        {title ? <Text style={styles.h1}>{title}</Text> : null}
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secure,
  multiline,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secure?: boolean;
  multiline?: boolean;
  keyboardType?: "default" | "email-address" | "numeric";
}) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#6d7b8d"
        secureTextEntry={secure}
        multiline={multiline}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === "email-address" || secure ? "none" : "sentences"}
        autoCorrect={keyboardType !== "email-address" && !secure}
        style={[styles.input, multiline && { height: 96, textAlignVertical: "top" }]}
      />
    </View>
  );
}

export function Btn({
  title,
  onPress,
  ghost,
}: {
  title: string;
  onPress: () => void;
  ghost?: boolean;
}) {
  const scale = React.useRef(new Animated.Value(1)).current;
  return (
    <Pressable
      accessibilityRole="button"
      onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: Platform.OS !== "web" }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: Platform.OS !== "web" }).start()}
      onPress={onPress}
    >
      <Animated.View style={[styles.btn, ghost && styles.ghost, { transform: [{ scale }] }]}>
        <Text style={[styles.btnText, ghost && { color: colors.cream }]}>{title}</Text>
      </Animated.View>
    </Pressable>
  );
}

export function Mute({ children }: { children: React.ReactNode }) {
  return <Text style={styles.mute}>{children}</Text>;
}

export function Err({ children }: { children?: string | null }) {
  if (!children) return null;
  return <Text style={styles.err}>{children}</Text>;
}

export function Chips({
  options,
  value,
  onPick,
}: {
  options: string[];
  value: string | string[];
  onPick: (v: string) => void;
}) {
  const picked = Array.isArray(value) ? value : [value];
  return (
    <View style={styles.chips}>
      {options.map((opt) => {
        const on = picked.includes(opt);
        return (
          <Pressable key={opt} accessibilityRole="button" onPress={() => onPick(opt)} style={[styles.chip, on && styles.chipOn]}>
            <Text style={[styles.chipText, on && styles.chipTextOn]}>{opt}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function Bar({ pct }: { pct: number }) {
  const w = Math.max(0, Math.min(100, pct));
  return (
    <View style={styles.barTrack}>
      <View style={[styles.barFill, { width: `${w}%` }]} />
    </View>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.mute}>{children}</Text>
    </View>
  );
}

export function NoticeBar({
  title,
  body,
  onOpen,
  onDismiss,
}: {
  title: string;
  body: string;
  onOpen: () => void;
  onDismiss: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onOpen} style={styles.notice}>
      <View style={{ flex: 1, paddingRight: 8 }}>
        <Text style={styles.noticeTitle}>{title}</Text>
        <Text style={styles.noticeBody} numberOfLines={2}>
          {body}
        </Text>
      </View>
      <Pressable accessibilityRole="button" onPress={onDismiss} style={styles.noticeX}>
        <Text style={{ color: colors.cream, fontWeight: "700" }}>OK</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.ink },
  pad: { padding: 20, paddingBottom: 48 },
  kicker: { color: colors.gold, letterSpacing: 2, fontSize: 11, textTransform: "uppercase", marginBottom: 6 },
  h1: { color: colors.cream, fontSize: 30, fontWeight: "600", marginBottom: 16 },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  label: { color: colors.mute, marginBottom: 6, fontSize: 13 },
  input: {
    backgroundColor: colors.ink2,
    color: colors.cream,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  btn: {
    backgroundColor: colors.gold,
    borderRadius: 999,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 8,
  },
  ghost: { backgroundColor: "transparent", borderWidth: 1, borderColor: colors.line },
  btnText: { color: colors.ink, fontWeight: "700" },
  mute: { color: colors.mute, lineHeight: 20, marginBottom: 10 },
  err: { color: colors.danger, marginVertical: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", marginBottom: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  chipOn: { backgroundColor: colors.gold, borderColor: colors.gold },
  chipText: { color: colors.cream, fontSize: 13 },
  chipTextOn: { color: colors.ink, fontWeight: "700" },
  barTrack: { height: 8, borderRadius: 8, backgroundColor: colors.ink, overflow: "hidden", marginTop: 8 },
  barFill: { height: "100%", backgroundColor: colors.gold },
  empty: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.gold,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  noticeTitle: { color: colors.ink, fontWeight: "700", marginBottom: 2 },
  noticeBody: { color: colors.ink, fontSize: 13, lineHeight: 18 },
  noticeX: { backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
});
