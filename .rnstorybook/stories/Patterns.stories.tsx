import { Feedback } from "@sincpro/mobile-ui/Feedback";
import { Form } from "@sincpro/mobile-ui/Form";
import { Audio, type Recording } from "@sincpro/mobile-ui/Media";
import { AppBar } from "@sincpro/mobile-ui/Navigation/Navigation.AppBar";
import { Typography } from "@sincpro/mobile-ui/Typography";
import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { View } from "react-native";

const meta: Meta = { title: "Components/Patterns" };
export default meta;

function Example() {
  const [channels, setChannels] = useState<string[]>(["email"]);
  const [status, setStatus] = useState<Recording["status"]>("idle");
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(45);
  const [saving, setSaving] = useState(false);
  return (
    <View className="gap-5">
      <AppBar
        actions={
          <AppBar.Action
            label="Guardar"
            loading={saving}
            onPress={() => {
              setSaving(true);
              setTimeout(() => setSaving(false), 1500);
            }}
            tone="tinted"
          />
        }
        safeArea={false}
        title="Preferencias"
      />
      <Form.MultiSelect
        label="Canales de aviso"
        onChange={setChannels}
        options={[
          { value: "email", label: "Correo electrónico" },
          { value: "push", label: "En este dispositivo" },
          {
            value: "sms",
            label: "SMS",
            description: "Requiere un número verificado",
            disabled: true,
          },
        ]}
        value={channels}
      />
      <View className="gap-2">
        <Typography.Text semibold>Audio · controles de demostración</Typography.Text>
        <Audio.Root
          elapsed={status === "idle" ? 0 : 12}
          mode="recording"
          onDiscard={() => setStatus("idle")}
          onStart={() => setStatus("recording")}
          onStop={() => setStatus("idle")}
          pause={{
            onPause: () => setStatus("paused"),
            onResume: () => setStatus("recording"),
          }}
          status={status}
        />
        <Audio.Root
          duration={180}
          elapsed={position}
          mode="playback"
          onPause={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
          onSeek={setPosition}
          playing={playing}
        >
          <Audio.Toggle />
          <View className="flex-1">
            <Typography.Text semibold variant="bodySmall">
              Pista de ejemplo
            </Typography.Text>
            <Audio.Seek />
          </View>
          <Audio.Time />
        </Audio.Root>
      </View>
      <Typography.Text semibold>Actividad reciente</Typography.Text>
      <Feedback.SkeletonLayout accessibilityLabel="Cargando actividad" variant="list" />
    </View>
  );
}

export const Overview: StoryObj = { render: () => <Example /> };
export const LoadingLayouts: StoryObj = {
  render: () => (
    <View className="gap-6">
      <Feedback.SkeletonLayout variant="record" />
      <Feedback.SkeletonLayout variant="form" />
      <Feedback.SkeletonLayout variant="list" />
    </View>
  ),
};
