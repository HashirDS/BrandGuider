import React, { useState } from "react";
import { Btn, Card, Err, Field, Mute, Screen } from "../ui";
import { useApp } from "../store/AppStore";

export function ResetScreen({ navigation }: any) {
  const { resetPassword } = useApp();
  const [email, setEmail] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  return (
    <Screen kicker="Account" title="Reset password">
      <Mute>Firebase will email a reset link. Check spam if it is slow.</Mute>
      <Card>
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
        <Err>{err}</Err>
        {ok ? <Mute>Reset email sent. Open it, then sign in with the new password.</Mute> : null}
        <Btn
          title="Send reset email"
          onPress={async () => {
            setErr(null);
            const fail = await resetPassword(email, "");
            if (fail) setErr(fail);
            else setOk(true);
          }}
        />
        <Btn ghost title="Back to sign in" onPress={() => navigation.goBack()} />
      </Card>
    </Screen>
  );
}
