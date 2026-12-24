import { expect, jest, test } from "@jest/globals";
import MultiSelect from "@sincpro/mobile-ui/Form/Form.MultiSelect";
import { fireEvent, render, screen } from "@testing-library/react-native";

jest.mock("@sincpro/mobile-ui/Display/Display.Icon", () => () => null);
jest.mock("expo-checkbox", () => ({ Checkbox: () => null }));

test("draft survives search and a failed save, including locked choices", async () => {
  const save = jest
    .fn<(values: number[]) => Promise<void>>()
    .mockRejectedValueOnce(new Error("Sin conexión"))
    .mockResolvedValue(undefined);
  const hidden = { includeHiddenElements: true };
  await render(
    <MultiSelect
      label="Zonas"
      value={[1]}
      options={[
        { label: "Norte", value: 1, disabled: true },
        { label: "Sur", value: 2 },
      ]}
      onChange={save}
    />,
  );
  await fireEvent.press(screen.getByRole("button", { name: "Zonas: Norte" }));
  await fireEvent.press(screen.getByRole("checkbox", { name: "Norte", ...hidden }));
  await fireEvent.press(screen.getByText("Sur", hidden));
  await fireEvent.changeText(screen.getByLabelText("Buscar opciones", hidden), "norte");
  expect(screen.queryByText("Sur", hidden)).toBeNull();
  expect(save).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText("Aplicar (2)", hidden));
  expect(screen.getByText("Sin conexión", hidden)).toBeTruthy();
  await fireEvent.press(screen.getByText("Aplicar (2)", hidden));
  expect(save).toHaveBeenLastCalledWith([1, 2]);
});

test("bulk changes only affect editable matches and can be reviewed before applying", async () => {
  const save = jest.fn<(values: number[]) => void>();
  const hidden = { includeHiddenElements: true };
  await render(
    <MultiSelect bulkActions label="Equipos" value={[1, 4]} options={[
      { label: "Sur fijo", value: 1, disabled: true },
      { label: "Sur A", value: 2 },
      { label: "Sur B", value: 3 },
      { label: "Norte", value: 4 },
      { label: "Este", value: 5 },
    ]} onChange={save} />,
  );
  await fireEvent.press(screen.getByLabelText("Equipos: 2 seleccionados"));
  const input = screen.getByLabelText("Buscar opciones",hidden);
  await fireEvent.changeText(input, "sur");
  await fireEvent.press(screen.getByText("Marcar resultados (2)", hidden));
  await fireEvent.press(screen.getByText("Desmarcar resultados (2)", hidden));
  await fireEvent.changeText(input, "");
  await fireEvent.press(screen.getByText("Elegidas (2)", hidden));
  expect(screen.queryByText("Este", hidden)).toBeNull();
  expect(screen.getByText("Norte", hidden)).toBeTruthy();
  expect(save).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText("Aplicar (2)", hidden));
  expect(save).toHaveBeenCalledWith([1, 4]);
});
