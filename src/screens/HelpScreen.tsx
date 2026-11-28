import React from "react";
import { Card, Mute, Screen } from "../ui";

export function HelpScreen() {
  return (
    <Screen kicker="Guide" title="How to use this app">
      <Card>
        <Mute>
          Why this app? Other tools either show likes, write a caption, or try to post for a company. A student still has no one place for: who I am, what I post next, and did it help my goal.
        </Mute>
      </Card>
      <Card>
        <Mute>
          Special feature: goal-tied tips. After three brand fields, the next step uses YOUR niche, YOUR goal, and YOUR last score ((likes + comments + shares) ÷ reach × 100). No Instagram login needed.
        </Mute>
      </Card>
      <Card>
        <Mute>1. Sign in with email and a password (8+ letters and a number).</Mute>
      </Card>
      <Card>
        <Mute>2. Your brand — one question at a time: what you do, one goal, who you help, then a short bio.</Mute>
      </Card>
      <Card>
        <Mute>3. Plan — pick Instagram or LinkedIn. Write a caption or tap Write with AI. Copy it into the real app when you post.</Mute>
      </Card>
      <Card>
        <Mute>4. Stats — type likes, comments, shares, and reach from the post. The score is (likes + comments + shares) ÷ reach × 100.</Mute>
      </Card>
      <Card>
        <Mute>5. Tips — after three brand fields. Tap Get my tips (AI). Gemini uses your niche, goal, and last score. If Gemini is busy, local tips still show. They do not post for you.</Mute>
      </Card>
      <Card>
        <Mute>6. Goals — if your goal has a number (like 1,200 followers), we show a bar from the follower changes you typed.</Mute>
      </Card>
      <Card>
        <Mute>7. Reminders: turn on “Remind me” on Plan. Allow phone alerts once. At that date and time a phone notice appears even if the app is closed. The More tab still shows a number. Google Sign-In is not required. Instagram/LinkedIn login is not in this version.</Mute>
      </Card>

      <Card>
        <Mute>Does it connect to Instagram or LinkedIn? No. That is listed as later work in the documents.</Mute>
      </Card>
      <Card>
        <Mute>Does it post for you? No. You paste the caption yourself.</Mute>
      </Card>
      <Card>
        <Mute>Does it write captions or posters, or do SEO? No.</Mute>
      </Card>
      <Card>
        <Mute>Google sign-in? Not in this version. Use email and password.</Mute>
      </Card>
      <Card>
        <Mute>Login and data save in Firebase. Closed-app alerts use the phone clock (Expo local notification). Test on a real phone, not only the computer browser.</Mute>
      </Card>
    </Screen>
  );
}
