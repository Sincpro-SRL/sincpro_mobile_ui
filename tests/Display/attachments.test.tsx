import { expect, jest, test } from "@jest/globals";
import Attachments, {
  type AttachmentTransfer,
} from "@sincpro/mobile-ui/Display/Display.Attachments";
import { fireEvent, render, screen } from "@testing-library/react-native";

jest.mock("@sincpro/mobile-ui/Display/Display.Icon", () => () => null);
jest.mock("@sincpro/mobile-ui/Display/Display.Image", () => () => null);

class FileRecord {
  #token = "original";
  constructor(
    readonly id: string,
    readonly name: string,
    readonly size: number,
  ) {}
  token() {
    return this.#token;
  }
}

const files = [
  new FileRecord("r", "Resumen.pdf", 1024),
  new FileRecord("p", "Foto.jpg", 0),
  new FileRecord("m", "Memo.txt", 4096),
];

test("a row dispatches the original object and keeps transfer actions independent", async () => {
  const open = jest.fn<(file: FileRecord) => void>();
  const retry = jest.fn();
  const cancel = jest.fn();
  const transfer: Record<string, AttachmentTransfer> = {
    p: { status: "uploading", progress: 0.38 },
    m: { status: "failed", operation: "upload", message: "Falta conexión" },
  };
  await render(
    <Attachments
      files={files}
      getTransfer={(file) => transfer[file.id]}
      onOpen={open}
      onRetry={retry}
      onCancel={cancel}
      onRemove={jest.fn()}
    />,
  );
  await fireEvent.press(screen.getByLabelText("Abrir Resumen.pdf"));
  expect(open.mock.calls[0][0]).toBe(files[0]);
  expect(open.mock.calls[0][0].token()).toBe("original");
  expect(screen.getByText(/1\sKB/)).toBeTruthy();
  expect(screen.getByText(/0\sB/)).toBeTruthy();
  expect(screen.getByRole("progressbar").props.accessibilityValue.now).toBe(38);
  expect(screen.queryByLabelText("Quitar Foto.jpg")).toBeNull();
  expect(screen.queryByLabelText("Abrir Memo.txt")).toBeNull();
  await fireEvent.press(screen.getByLabelText("Reintentar Memo.txt"));
  expect(retry.mock.calls[0][0]).toBe(files[2]);
  await fireEvent.press(screen.getByLabelText("Cancelar transferencia de Foto.jpg"));
  expect(cancel.mock.calls[0][0]).toBe(files[1]);
});

test("read-only keeps download controls and hides changes", async () => {
  const download = jest.fn();
  const retry = jest.fn();
  const props = {
    files,
    readOnly: true,
    onAdd: jest.fn(),
    onDownload: download,
    onRetry: retry,
    onRemove: jest.fn(),
  };
  const view = await render(<Attachments {...props} />);
  expect(screen.queryByText("Agregar")).toBeNull();
  expect(screen.queryByLabelText(/Quitar/)).toBeNull();
  await fireEvent.press(screen.getByLabelText("Descargar Resumen.pdf"));
  expect(download.mock.calls[0][0]).toBe(files[0]);
  await view.rerender(
    <Attachments {...props} getTransfer={() => ({ status: "downloading" })} />,
  );
  expect(screen.getAllByRole("progressbar")[0].props.accessibilityState.busy).toBe(true);
  expect(screen.queryByLabelText("Descargar Resumen.pdf")).toBeNull();
  await view.rerender(
    <Attachments
      {...props}
      getTransfer={() => ({
        status: "failed",
        operation: "download",
        message: "No disponible",
      })}
    />,
  );
  await fireEvent.press(screen.getByLabelText("Reintentar Resumen.pdf"));
  expect(retry).toHaveBeenCalledTimes(1);
});

test("the capped preview opens the full list and closes before opening a file", async () => {
  const open = jest.fn();
  const add = jest.fn();
  const view = await render(<Attachments files={[]} onAdd={add} />);
  expect(screen.getByText("Sin archivos adjuntos")).toBeTruthy();
  await fireEvent.press(screen.getByText("Agregar"));
  expect(add).toHaveBeenCalledTimes(1);
  await view.rerender(
    <Attachments files={files} onOpen={open} maxFiles={3} onAdd={add} previewCount={1} />,
  );
  expect(screen.queryByText("Agregar")).toBeNull();
  expect(screen.queryByText("Memo.txt")).toBeNull();
  await fireEvent.press(screen.getByText("Ver todos (3)"));
  await fireEvent.press(
    screen.getByLabelText("Abrir Memo.txt", { includeHiddenElements: true }),
  );
  expect(open.mock.calls[0][0]).toBe(files[2]);
  expect(screen.queryByText("Memo.txt")).toBeNull();
});

test("a transfer failure outside the preview stays discoverable", async () => {
  const retry = jest.fn();
  await render(
    <Attachments
      files={files}
      previewCount={1}
      onRetry={retry}
      getTransfer={(file) =>
        file.id === "m"
          ? { status: "failed", operation: "upload", message: "Sin red" }
          : undefined
      }
    />,
  );
  await fireEvent.press(screen.getByText("Revisar errores · Ver todos (3)"));
  await fireEvent.press(
    screen.getByLabelText("Reintentar Memo.txt", { includeHiddenElements: true }),
  );
  expect(retry.mock.calls[0][0]).toBe(files[2]);
});
