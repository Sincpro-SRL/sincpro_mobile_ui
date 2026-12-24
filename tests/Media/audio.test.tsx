import { expect, jest, test } from "@jest/globals";
import { Audio } from "@sincpro/mobile-ui/Media";
import { fireEvent, render, screen } from "@testing-library/react-native";

jest.mock("@sincpro/mobile-ui/Display/Display.Icon", () => () => null);

test("recording controls follow the host and lock while busy", async () => {
  const onStart = jest.fn();
  const onStop = jest.fn();
  const props = { mode: "recording", elapsed: 62, onStart, onStop } as const;
  const view = await render(<Audio.Root {...props} status="idle" />);
  await fireEvent.press(screen.getByLabelText("Grabar audio"));
  expect(onStart).toHaveBeenCalledTimes(1);
  await view.rerender(<Audio.Root {...props} status="recording" busy />);
  expect(screen.getByText("1:02")).toBeTruthy();
  await fireEvent.press(screen.getByLabelText("Detener grabación"));
  expect(onStop).not.toHaveBeenCalled();
  await view.rerender(<Audio.Root {...props} status="recording" />);
  await fireEvent.press(screen.getByLabelText("Detener grabación"));
  expect(onStop).toHaveBeenCalledTimes(1);
});

test("playback slots compose independently and clamp time", async () => {
  const pause = jest.fn();
  await render(
    <Audio.Root
      mode="playback"
      playing
      elapsed={72}
      duration={70}
      onPlay={jest.fn()}
      onPause={pause}
    >
      <Audio.Time />
      <Audio.Toggle />
    </Audio.Root>,
  );
  expect(screen.getByText("1:10 / 1:10")).toBeTruthy();
  await fireEvent.press(screen.getByLabelText("Pausar"));
  expect(pause).toHaveBeenCalledTimes(1);
});
