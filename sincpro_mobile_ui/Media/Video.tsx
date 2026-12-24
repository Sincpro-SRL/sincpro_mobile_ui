import MediaEmbed from "@sincpro/mobile-ui/Display/Display.MediaEmbed";
import Pressable from "@sincpro/mobile-ui/primitives/Pressable";
import { Typography } from "@sincpro/mobile-ui/Typography";
import type { ImageSource } from "@sincpro/mobile-ui/utils/image";
import { useEvent } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { useState } from "react";
import { ActivityIndicator, View } from "react-native";

export interface VideoProps {
  source: string | number;
  title: string;
  poster?: ImageSource;
  aspectRatio?: number;
  testID?: string;
}

function Player({
  source,
  title,
  retry,
}: Pick<VideoProps, "source" | "title"> & { retry: () => void }) {
  const player = useVideoPlayer(source, (instance) => instance.play());
  const { status } = useEvent(player, "statusChange", { status: player.status });
  if (status === "error")
    return (
      <View className="flex-1 items-center justify-center px-3">
        <Typography.Text accessibilityRole="alert" align="center" variant="bodySmall">
          No se pudo reproducir el video.
        </Typography.Text>
        <Pressable
          accessibilityRole="button"
          className="min-h-12 justify-center px-3"
          onPress={retry}
        >
          <Typography.Text className="text-text-accent" semibold>
            Reintentar
          </Typography.Text>
        </Pressable>
      </View>
    );
  return (
    <>
      <VideoView
        accessibilityLabel={title}
        contentFit="contain"
        fullscreenOptions={{ enable: true }}
        nativeControls
        player={player}
        style={{ flex: 1 }}
      />
      {status === "loading" ? (
        <ActivityIndicator
          accessibilityLabel="Cargando video"
          pointerEvents="none"
          style={{ position: "absolute", alignSelf: "center", top: "45%" }}
        />
      ) : null}
    </>
  );
}

const LANDSCAPE = 16 / 9;

function Clip({ source, poster, title, aspectRatio = LANDSCAPE, testID }: VideoProps) {
  const [attempt, setAttempt] = useState(0);
  const start = () => setAttempt((n) => n + 1);
  if (!attempt && poster)
    return (
      <MediaEmbed
        aspectRatio={aspectRatio}
        onPress={start}
        testID={testID}
        thumbnail={poster}
        title={title}
      />
    );
  return (
    <View
      className="bg-bg-muted rounded-lg overflow-hidden"
      style={{ aspectRatio, width: "100%" }}
      testID={testID}
    >
      {attempt ? (
        <Player key={attempt} retry={start} source={source} title={title} />
      ) : (
        <Pressable
          accessibilityRole="button"
          className="flex-1 items-center justify-center"
          onPress={start}
        >
          <Typography.Text semibold>Reproducir {title}</Typography.Text>
        </Pressable>
      )}
    </View>
  );
}

export function Video(props: VideoProps) {
  return <Clip key={`${typeof props.source}:${props.source}`} {...props} />;
}
