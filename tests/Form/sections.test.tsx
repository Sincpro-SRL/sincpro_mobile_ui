import { expect, jest, test } from "@jest/globals";
import DirtyActions from "@sincpro/mobile-ui/Form/Form.DirtyActions";
import { Sections } from "@sincpro/mobile-ui/Form/Form.Sections";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { useState } from "react";
import { Text, TextInput } from "react-native";

jest.mock("@sincpro/mobile-ui/Display/Display.Icon", () => () => null);

const main = { id: "base", title: "Datos" };
const other = {
  id: "details",
  title: "Contacto",
  errors: [{ id: "email", label: "Correo", message: "Falta el correo" }],
};

function Draft() {
  const [value, setValue] = useState("");
  return <TextInput testID="name" value={value} onChangeText={setValue} />;
}

test("the summary reveals the field before focus and switching back keeps drafts", async () => {
  const focus = jest.fn((_id: string) => {
    expect(screen.getByText("Dirección")).toBeTruthy();
  });
  const change = jest.fn();
  await render(
    <Sections.Root sections={[main, other]} onChange={change} onFocusError={focus}>
      <Sections.Index testID="index" />
      <Sections.Summary />
      <Sections.Panel id="base">
        <Draft />
      </Sections.Panel>
      <Sections.Panel id="details" testID="contact">
        <Text>Dirección</Text>
      </Sections.Panel>
    </Sections.Root>,
  );
  expect(screen.queryByText("Dirección")).toBeNull();
  await fireEvent.changeText(screen.getByTestId("name"), "Ana");
  await fireEvent.press(screen.getByLabelText("Correo: Falta el correo"));
  expect(change).toHaveBeenCalledWith("details");
  expect(focus).not.toHaveBeenCalled();
  await fireEvent(screen.getByTestId("contact"), "layout");
  await fireEvent(screen.getByTestId("contact"), "layout");
  await waitFor(() => expect(focus).toHaveBeenCalledTimes(1));
  expect(focus).toHaveBeenCalledWith("email");
  await fireEvent.press(screen.getByTestId("index"));
  await fireEvent.press(
    screen.getByRole("button", { name: "Datos", includeHiddenElements: true }),
  );
  expect(screen.getByTestId("name").props.value).toBe("Ana");
  const hidden = screen.getByTestId("contact", { includeHiddenElements: true });
  expect(hidden.props.onLayout).toBeDefined();
  await fireEvent(hidden, "layout");
  expect(focus).toHaveBeenCalledTimes(1);
  expect(screen.queryByText("Dirección")).toBeNull();
  await fireEvent.press(screen.getByTestId("index"));
  await fireEvent.press(
    screen.getByRole("button", { name: "Contacto, 1 error", includeHiddenElements: true }),
  );
  await fireEvent(screen.getByTestId("contact"), "layout");
  await waitFor(() => expect(focus).toHaveBeenCalledTimes(2));
});

test("when a dynamic section disappears the remaining section is readable without an index", async () => {
  const example = (show: boolean) => (
    <Sections.Root sections={show ? [other, main] : [main]}>
      <Sections.Index testID="index" />
      <Sections.Panel id="base">
        <Text>Principal</Text>
      </Sections.Panel>
      <Sections.Panel id="details" testID="contact">
        <Text>Dirección</Text>
      </Sections.Panel>
    </Sections.Root>
  );
  const view = await render(example(true));
  expect(screen.getByText("Dirección")).toBeTruthy();
  await view.rerender(example(false));
  expect(screen.queryByTestId("index")).toBeNull();
  expect(screen.getByText("Principal")).toBeTruthy();
  expect(screen.queryByText("Dirección", { includeHiddenElements: true })).toBeNull();
});

test("a blocked draft may be discarded, a failed save retried and a pending one left alone", async () => {
  const props = { onDiscard: jest.fn(), onSave: jest.fn() };
  const view = await render(<DirtyActions {...props} blocked="Faltan datos" />);
  await fireEvent.press(screen.getByLabelText("Guardar"));
  expect(props.onSave).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByLabelText("Descartar"));
  await view.rerender(<DirtyActions {...props} error="Inténtalo de nuevo" />);
  expect(screen.getByText("Inténtalo de nuevo")).toBeTruthy();
  await fireEvent.press(screen.getByLabelText("Guardar"));
  await view.rerender(<DirtyActions {...props} saving />);
  await fireEvent.press(screen.getByLabelText("Guardar"));
  await fireEvent.press(screen.getByLabelText("Descartar"));
  expect(props.onSave).toHaveBeenCalledTimes(1);
  expect(props.onDiscard).toHaveBeenCalledTimes(1);
});
