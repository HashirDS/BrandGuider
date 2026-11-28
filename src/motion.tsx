import React, { useEffect, useRef } from "react";
import { Animated, Image, ImageSourcePropType, Platform, Pressable, StyleSheet, View, ViewStyle } from "react-native";

const native = Platform.OS !== "web";

export function FadeUp({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: ViewStyle }) {
  const y = useRef(new Animated.Value(8)).current;
  const o = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(o, { toValue: 1, duration: 520, delay, useNativeDriver: native }),
      Animated.timing(y, { toValue: 0, duration: 520, delay, useNativeDriver: native }),
    ]).start();
  }, [delay, o, y]);
  return <Animated.View style={[{ opacity: o, transform: [{ translateY: y }] }, style]}>{children}</Animated.View>;
}

export function PressCard({ children, onPress, style }: { children: React.ReactNode; onPress: () => void; style?: ViewStyle }) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Pressable
      accessibilityRole="button"
      onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: native }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: native }).start()}
      onPress={onPress}
    >
      <Animated.View style={[{ transform: [{ scale }] }, style]}>{children}</Animated.View>
    </Pressable>
  );
}

export function KenBurns({ source, height = 220 }: { source: ImageSourcePropType; height?: number }) {
  const scale = useRef(new Animated.Value(1.05)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.16, duration: 9000, useNativeDriver: native }),
        Animated.timing(scale, { toValue: 1.05, duration: 9000, useNativeDriver: native }),
      ])
    ).start();
  }, [scale]);
  return (
    <View style={[styles.clip, { height, minHeight: height }]}>
      <Animated.View style={[styles.fill, { transform: [{ scale }] }]}>
        <Image source={source} style={styles.fill} resizeMode="cover" />
      </Animated.View>
    </View>
  );
}

export function Photo({ uri, height = 140 }: { uri: string; height?: number }) {
  return <Image source={{ uri }} style={{ width: "100%", height, borderRadius: 16 }} resizeMode="cover" />;
}

const styles = StyleSheet.create({
  clip: { overflow: "hidden", borderRadius: 22, width: "100%", backgroundColor: "#132238" },
  fill: { width: "100%", height: "100%" },
});
