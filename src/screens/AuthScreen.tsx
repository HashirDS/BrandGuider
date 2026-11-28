import React, { useState } from "react";
import { Text, View } from "react-native";
import { Btn, Card, Err, Field, Mute, Screen } from "../ui";
import { useApp } from "../store/AppStore";
import { colors } from "../theme";
import { FadeUp, KenBurns } from "../motion";

export function AuthScreen({ navigation }: any) {
  const { login, register } = useApp();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const go = async () => {
    setErr(null);
    const fail =
      mode === "login" ? await login(email, password) : await register(name, email, password);
    if (fail) setErr(fail);
  };

  return (
    <Screen>
      <FadeUp>
        <View style={{ marginBottom: 16, borderRadius: 22, overflow: "hidden" }}>
          <KenBurns source={require("../../assets/photos/auth.jpg")} height={168} />
        </View>
        <Text style={{ color: colors.gold, letterSpacing: 2, fontSize: 11, textTransform: "uppercase" }}>
          Brand Guider
        </Text>
        <Text style={{ color: colors.cream, fontSize: 30, fontWeight: "700", marginBottom: 8 }}>
          {mode === "login" ? "Welcome back" : "Create account"}
        </Text>
        <Mute>
          Accounts are stored in Firebase. Create one here. Password needs 8+ characters, with letters and a number. The
          handout login zarish@brandguider.app / User1234 is no longer accepted by Firebase.
        </Mute>
      </FadeUp>
      <Card>
        {mode === "register" ? <Field label="Full name" value={name} onChangeText={setName} /> : null}
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <Field label="Password" value={password} onChangeText={setPassword} secure />
        <Err>{err}</Err>
        <Btn title={mode === "login" ? "Sign in" : "Create account"} onPress={go} />
        <Btn
          ghost
          title={mode === "login" ? "Need an account?" : "Already have an account?"}
          onPress={() => {
            setErr(null);
            setMode(mode === "login" ? "register" : "login");
          }}
        />
        <Btn ghost title="Forgot password?" onPress={() => navigation.navigate("Reset")} />
      </Card>
    </Screen>
  );
}
