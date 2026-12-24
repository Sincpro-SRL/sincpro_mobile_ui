import { Form } from "@sincpro/mobile-ui/Form";
import { Video } from "@sincpro/mobile-ui/Media/Video";
import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { View } from "react-native";

const meta: Meta = { title: "Components/Media/Video" };
export default meta;

function Example() {
  const [uri, setUri] = useState("");
  return (
    <View className="gap-4">
      <Form.Input
        accessibilityLabel="Dirección del video"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        onChangeText={setUri}
        placeholder="https://…/video.mp4"
        value={uri}
      />
      {uri.trim() ? <Video source={uri.trim()} title="Video" /> : null}
    </View>
  );
}

export const Inline: StoryObj = { render: () => <Example /> };
