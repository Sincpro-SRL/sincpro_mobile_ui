import { expect, jest, test } from "@jest/globals";
import LineItems from "@sincpro/mobile-ui/Form/Form.LineItems";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Text } from "react-native";

jest.mock("@sincpro/mobile-ui/Display/Display.Icon", () => () => null);

class Item {
  #name: string;
  constructor(readonly id: string, name: string) {
    this.#name = name;
  }
  name() {
    return this.#name;
  }
}
const items = [new Item("a", "Cable"), new Item("b", "Trípode"), new Item("c", "Soporte")];
const props = {
  items,
  keyExtractor: (item: Item) => item.id,
  getSummary: (item: Item) => ({
    title: item.name(),
    detail: "Taller",
    error: item.id === "b" ? "Falta cantidad" : undefined,
  }),
  previewCount: 1,
};
const hidden = { includeHiddenElements: true };

test("the preview flags hidden errors and resolves the original item after searching", async () => {
  const edit = jest.fn<(item: Item) => void>();
  await render(<LineItems {...props} onEdit={edit} footer="Total de unidades" />);
  expect(screen.queryByText("Trípode")).toBeNull();
  await fireEvent.press(screen.getByText("Revisar errores · Ver todas (3)"));
  await fireEvent.changeText(screen.getByLabelText("Buscar líneas", hidden), "taller tripode");
  expect(screen.getByText("Falta cantidad", hidden)).toBeTruthy();
  expect(screen.queryByText("Soporte", hidden)).toBeNull();
  await fireEvent.press(screen.getByLabelText("Editar Trípode, Taller", hidden));
  expect(edit.mock.calls[0][0]).toBe(items[1]);
  expect(screen.queryByLabelText("Buscar líneas", hidden)).toBeNull();
  expect(screen.getByText("Total de unidades")).toBeTruthy();
});

test("read-only hides editing controls and keeps the full collection accessible", async () => {
  const controls = jest.fn(() => <Text>Control</Text>);
  await render(<LineItems {...props} readOnly onAdd={jest.fn()} onEdit={jest.fn()} renderControls={controls} />);
  expect(screen.queryByText("Agregar")).toBeNull();
  expect(screen.queryByLabelText(/Editar/)).toBeNull();
  await fireEvent.press(screen.getByText(/Ver todas/));
  expect(screen.getByText("Trípode", hidden)).toBeTruthy();
  expect(screen.queryByLabelText(/Editar/, hidden)).toBeNull();
  expect(controls).not.toHaveBeenCalled();
});

test("the empty state allows adding the first line", async () => {
  const add = jest.fn();
  await render(<LineItems {...props} items={[]} onAdd={add} />);
  expect(screen.getByText("Sin líneas")).toBeTruthy();
  await fireEvent.press(screen.getByText("Agregar"));
  expect(add).toHaveBeenCalledTimes(1);
});
