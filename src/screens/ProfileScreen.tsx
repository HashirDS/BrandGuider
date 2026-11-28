import React, { useState } from "react";
import { Text } from "react-native";
import { Btn, Card, Chips, Err, Field, Label, Mute, Screen } from "../ui";
import { useApp } from "../store/AppStore";
import { BIO_TEMPLATES, NICHES, THEMES, fillBio } from "../domain/rules";
import { writeBio } from "../services/gemini";
import { colors } from "../theme";

const PLATFORMS = ["Instagram", "LinkedIn", "Twitter"];

export function ProfileScreen() {
  const { profile, saveProfile, geminiOn } = useApp();
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [niche, setNiche] = useState(profile?.niche || NICHES[2]);
  const [smartGoal, setSmartGoal] = useState(profile?.smartGoal || "");
  const [audience, setAudience] = useState(profile?.audience || "");
  const [visualTheme, setVisualTheme] = useState(profile?.visualTheme || THEMES[0]);
  const [bio, setBio] = useState(profile?.bio || "");
  const [platforms, setPlatforms] = useState<string[]>(profile?.platforms?.length ? profile.platforms : ["LinkedIn"]);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState("");

  const togglePlat = (v: string) => {
    setPlatforms((cur) => (cur.includes(v) ? cur.filter((p) => p !== v) : [...cur, v]));
  };

  const save = async () => {
    const fail = await saveProfile({ niche, smartGoal, audience, visualTheme, bio, platforms });
    setErr(fail);
    setOk(fail ? "" : "Saved.");
  };

  return (
    <Screen kicker={`Step ${step + 1} of 4`} title="Your brand">
      <Mute>One question at a time. Simple words are enough. We keep a short history when you save.</Mute>

      {step === 0 ? (
        <Card>
          <Label>What you do</Label>
          <Chips options={NICHES} value={niche} onPick={setNiche} />
          <Btn title="Next" onPress={() => setStep(1)} />
        </Card>
      ) : null}

      {step === 1 ? (
        <Card>
          <Field
            label="One clear goal"
            value={smartGoal}
            onChangeText={setSmartGoal}
            placeholder="Grow LinkedIn to 1,200 people in 90 days"
            multiline
          />
          <Mute>Put a number in the goal so the Goals page can show a bar.</Mute>
          <Btn title="Next" onPress={() => setStep(2)} />
          <Btn ghost title="Back" onPress={() => setStep(0)} />
        </Card>
      ) : null}

      {step === 2 ? (
        <Card>
          <Field
            label="Who you help"
            value={audience}
            onChangeText={setAudience}
            placeholder="Students looking for their first job"
            multiline
          />
          <Label>Where you post</Label>
          <Chips options={PLATFORMS} value={platforms} onPick={togglePlat} />
          <Btn title="Next" onPress={() => setStep(3)} />
          <Btn ghost title="Back" onPress={() => setStep(1)} />
        </Card>
      ) : null}

      {step === 3 ? (
        <Card>
          <Label>Look and feel</Label>
          <Chips options={THEMES} value={visualTheme} onPick={setVisualTheme} />
          <Field label="Short bio" value={bio} onChangeText={setBio} multiline />
          {geminiOn ? (
            <Btn
              ghost
              title={busy ? "Writing…" : "Write bio with AI"}
              onPress={async () => {
                setBusy(true);
                setErr(null);
                try {
                  setBio(await writeBio({ niche, smartGoal, audience, bio, visualTheme, platforms } as any));
                } catch (e) {
                  setErr(e instanceof Error ? e.message : "AI could not write a bio.");
                }
                setBusy(false);
              }}
            />
          ) : null}
          <Label>Pick a simple bio</Label>
          {BIO_TEMPLATES.map((t) => (
            <Btn key={t} ghost title={fillBio(t, niche, audience)} onPress={() => setBio(fillBio(t, niche, audience))} />
          ))}
          <Err>{err}</Err>
          {ok ? <Text style={{ color: colors.ok }}>{ok}</Text> : null}
          <Btn title="Save brand" onPress={save} />
          <Btn ghost title="Back" onPress={() => setStep(2)} />
        </Card>
      ) : null}

      {profile?.history?.slice(-3).reverse().map((h) => (
        <Mute key={h.at}>
          Saved {h.at.slice(0, 16).replace("T", " ")}
        </Mute>
      ))}
    </Screen>
  );
}
