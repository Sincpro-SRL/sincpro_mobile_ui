import { expect, jest, test } from "@jest/globals";
import { Video } from "@sincpro/mobile-ui/Media/Video";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { useVideoPlayer } from "expo-video";

jest.mock("@sincpro/mobile-ui/Display/Display.MediaEmbed", () => () => null);
jest.mock("expo", () => ({ useEvent: (player: object) => player }));
jest.mock("expo-video", () => {
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  return { VideoView: View, useVideoPlayer: jest.fn(() => ({ status: "readyToPlay" })) };
});

test("a video only mounts its player on demand and resets for a new source", async () => {
  const view = await render(<Video source="file:///a.mp4" title="Clip" />);
  expect(useVideoPlayer).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText("Reproducir Clip"));
  expect(useVideoPlayer).toHaveBeenCalledWith("file:///a.mp4", expect.any(Function));
  expect(screen.getByLabelText("Clip")).toBeTruthy();
  await view.rerender(<Video source="file:///b.mp4" title="Otro" />);
  expect(screen.getByText("Reproducir Otro")).toBeTruthy();
});
