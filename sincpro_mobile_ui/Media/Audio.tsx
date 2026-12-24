import IconButton from "@sincpro/mobile-ui/Actions/Actions.IconButton";
import Slider from "@sincpro/mobile-ui/Form/Form.Slider";
import { cn } from "@sincpro/mobile-ui/theme/tw";
import { Typography } from "@sincpro/mobile-ui/Typography";
import { createContext, type ReactNode, useContext } from "react";
import { View } from "react-native";

export interface Playback {
  mode: "playback";
  playing: boolean;
  duration: number;
  onPlay: () => void;
  onPause: () => void;
  onSeek?: (seconds: number) => void;
}

export interface Recording {
  mode: "recording";
  status: "idle" | "recording" | "paused";
  onStart: () => void;
  onStop: () => void;
  onDiscard?: () => void;
  pause?: { onPause: () => void; onResume: () => void };
}

export type AudioProps = (Playback | Recording) & {
  /** Elapsed seconds from the host's player or recorder. */
  elapsed: number;
  busy?: boolean;
  disabled?: boolean;
  children?: ReactNode;
  className?: string;
  testID?: string;
};

const Context = createContext<AudioProps | null>(null);

function useAudio() {
  const audio = useContext(Context);
  if (!audio) throw new Error("Audio controls require Audio.Root");
  return audio;
}

function seconds(value: number) {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

function clock(value: number) {
  const time = seconds(value);
  return `${Math.floor(time / 60)}:${String(time % 60).padStart(2, "0")}`;
}

function Time() {
  const audio = useAudio();
  const duration = audio.mode === "playback" ? seconds(audio.duration) : 0;
  const current = duration ? Math.min(audio.elapsed, duration) : audio.elapsed;
  return (
    <Typography.Text variant="caption">
      {duration ? `${clock(current)} / ${clock(duration)}` : clock(current)}
    </Typography.Text>
  );
}

function Seek() {
  const audio = useAudio();
  if (audio.mode !== "playback" || !audio.onSeek || !seconds(audio.duration)) return null;
  return (
    <Slider
      accessibilityLabel="Posición de reproducción"
      disabled={audio.disabled || audio.busy}
      max={seconds(audio.duration)}
      onChange={audio.onSeek}
      value={Math.min(seconds(audio.elapsed), seconds(audio.duration))}
    />
  );
}

function Toggle() {
  const audio = useAudio();
  const props = {
    disabled: audio.disabled || audio.busy,
    loading: audio.busy,
    rounded: true,
  } as const;
  if (audio.mode === "playback") {
    return (
      <IconButton
        {...props}
        accessibilityLabel={audio.playing ? "Pausar" : "Reproducir"}
        icon={audio.playing ? "pause" : "play"}
        onPress={audio.playing ? audio.onPause : audio.onPlay}
        variant="primary"
      />
    );
  }
  if (audio.status === "idle")
    return (
      <IconButton
        {...props}
        accessibilityLabel="Grabar audio"
        icon="microphone"
        onPress={audio.onStart}
        variant="primary"
      />
    );
  if (!audio.pause) return null;
  const paused = audio.status === "paused";
  return (
    <IconButton
      {...props}
      accessibilityLabel={paused ? "Reanudar grabación" : "Pausar grabación"}
      icon={paused ? "microphone" : "pause"}
      onPress={paused ? audio.pause.onResume : audio.pause.onPause}
    />
  );
}

function Stop() {
  const audio = useAudio();
  if (audio.mode !== "recording" || audio.status === "idle") return null;
  return (
    <IconButton
      accessibilityLabel="Detener grabación"
      disabled={audio.disabled || audio.busy}
      icon="stop-recording"
      onPress={audio.onStop}
    />
  );
}

function Discard() {
  const audio = useAudio();
  if (audio.mode !== "recording" || audio.status === "idle" || !audio.onDiscard) return null;
  return (
    <IconButton
      accessibilityLabel="Descartar grabación"
      disabled={audio.disabled || audio.busy}
      icon="delete"
      onPress={audio.onDiscard}
    />
  );
}

function Root(props: AudioProps) {
  return (
    <Context.Provider value={props}>
      <View
        className={cn("flex-row items-center gap-3", props.className)}
        testID={props.testID}
      >
        {props.children ?? (
          <>
            <Toggle />
            <View className="flex-1 gap-1">
              {props.mode === "recording" ? (
                <Typography.Text
                  accessibilityLiveRegion="polite"
                  className={
                    props.status === "recording" ? "text-danger" : "text-text-primary"
                  }
                  semibold
                  variant="bodySmall"
                >
                  {props.status === "idle"
                    ? "Audio"
                    : props.status === "paused"
                      ? "En pausa"
                      : "Grabando"}
                </Typography.Text>
              ) : (
                <Seek />
              )}
              <Time />
            </View>
            <Stop />
            <Discard />
          </>
        )}
      </View>
    </Context.Provider>
  );
}

export const Audio = { Root, Toggle, Time, Seek, Stop, Discard };
