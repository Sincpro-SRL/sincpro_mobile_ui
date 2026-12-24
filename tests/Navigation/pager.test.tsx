import { expect, jest, test } from "@jest/globals";
import Pager from "@sincpro/mobile-ui/Navigation/Navigation.Pager";
import { fireEvent, render, screen } from "@testing-library/react-native";

jest.mock("@sincpro/mobile-ui/Display/Display.Icon", () => () => null);

test("the host owns the position and no move crosses an end or a pending edit", async () => {
  const change = jest.fn();
  const props = { position: 1, total: 3, onChange: change };
  const view = await render(<Pager {...props} />);
  const press = async () => {
    await fireEvent.press(screen.getByLabelText("Registro anterior"));
    await fireEvent.press(screen.getByLabelText("Registro siguiente"));
  };
  await press();
  expect(change.mock.calls).toEqual([[2]]);
  expect(screen.getByLabelText("1 de 3")).toBeTruthy();
  await view.rerender(<Pager {...props} position={2} disabled />);
  await press();
  await view.rerender(<Pager {...props} position={2} loading />);
  await press();
  expect(change).toHaveBeenCalledTimes(1);
  await view.rerender(<Pager {...props} position={3} />);
  await press();
  expect(change.mock.calls).toEqual([[2], [2]]);
  await view.rerender(<Pager {...props} total={0} />);
  expect(screen.queryByRole("button")).toBeNull();
});
