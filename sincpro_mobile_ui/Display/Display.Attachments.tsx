import { FlashList } from "@shopify/flash-list";
import IconButton from "@sincpro/mobile-ui/Actions/Actions.IconButton";
import Sheet from "@sincpro/mobile-ui/Dialog/Dialog.Sheet";
import Icon from "@sincpro/mobile-ui/Display/Display.Icon";
import DisplayImage from "@sincpro/mobile-ui/Display/Display.Image";
import ListGroup from "@sincpro/mobile-ui/Display/Display.ListGroup";
import Progress from "@sincpro/mobile-ui/Feedback/Feedback.Progress";
import Pressable from "@sincpro/mobile-ui/primitives/Pressable";
import { useTheme } from "@sincpro/mobile-ui/theme";
import { Typography } from "@sincpro/mobile-ui/Typography";
import { uniqueKeys } from "@sincpro/mobile-ui/utils/keys";
import { normalizeProgress } from "@sincpro/mobile-ui/utils/progress";
import { type ReactNode, useRef, useState } from "react";
import { View } from "react-native";

export interface AttachmentFile {
  id: string;
  name: string;
  /** Bytes. */
  size?: number;
  mimeType?: string;
  thumbnailUri?: string;
  detail?: string;
}

/** Absence means ready. Progress uses the same 0–1 scale as Feedback.Progress. */
export type AttachmentTransfer =
  | { status: "uploading" | "downloading"; progress?: number }
  | { status: "failed"; operation: "upload" | "download"; message: string };

export interface AttachmentRowProps<T extends AttachmentFile> {
  file: T;
  transfer?: AttachmentTransfer;
  readOnly?: boolean;
  onOpen?: (file: T) => void;
  onDownload?: (file: T) => void;
  onRemove?: (file: T) => void;
  onRetry?: (file: T) => void;
  onCancel?: (file: T) => void;
  renderThumbnail?: (file: T) => ReactNode;
}

export interface AttachmentsProps<T extends AttachmentFile> extends Omit<
  AttachmentRowProps<T>,
  "file" | "transfer"
> {
  files: readonly T[];
  /** Keep transfer state separate from the original file. */
  getTransfer?: (file: T) => AttachmentTransfer | undefined;
  title?: string;
  emptyLabel?: string;
  onAdd?: () => void;
  maxFiles?: number;
  previewCount?: number;
  className?: string;
  testID?: string;
}

const units = ["B", "KB", "MB", "GB", "TB"];
const decimal = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

function fileSize(bytes: number) {
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit++;
  }
  return `${decimal.format(size)} ${units[unit]}`;
}

function Thumbnail({ file }: { file: AttachmentFile }) {
  if (file.thumbnailUri)
    return (
      <DisplayImage
        accessible={false}
        height={40}
        radius={8}
        source={{ uri: file.thumbnailUri }}
        width={40}
      />
    );
  const mime = file.mimeType?.toLowerCase().split(";")[0];
  const kind = mime?.startsWith("image/")
    ? "image"
    : mime?.startsWith("video/")
      ? "play"
      : mime?.startsWith("audio/")
        ? "volume"
        : "document";
  return (
    <View className="h-10 w-10 items-center justify-center rounded-lg bg-bg-muted">
      <Icon name={kind} size={20} />
    </View>
  );
}

function Row<T extends AttachmentFile>({
  file,
  transfer,
  onOpen,
  onDownload,
  onRemove,
  onRetry,
  onCancel,
  readOnly,
  renderThumbnail,
}: AttachmentRowProps<T>) {
  const theme = useTheme();
  const failed = transfer?.status === "failed";
  const running = transfer && !failed;
  const canManageTransfer =
    !readOnly ||
    transfer?.status === "downloading" ||
    (failed && transfer.operation === "download");
  const progress =
    running && transfer.progress !== undefined
      ? normalizeProgress(transfer.progress)
      : undefined;
  const label = transfer?.status === "downloading" ? "Descargando" : "Subiendo";
  const extension =
    file.name.lastIndexOf(".") > 0 ? file.name.split(".").pop()?.toUpperCase() : undefined;
  const detail = [
    extension,
    file.size !== undefined && Number.isFinite(file.size) && file.size >= 0
      ? fileSize(file.size)
      : null,
    file.detail,
  ]
    .filter(Boolean)
    .join(" · ");
  const content = (
    <>
      {renderThumbnail ? renderThumbnail(file) : <Thumbnail file={file} />}
      <View className="flex-1 gap-1">
        <Typography.Text
          ellipsizeMode="middle"
          numberOfLines={2}
          semibold
          variant="bodySmall"
        >
          {file.name}
        </Typography.Text>
        {detail ? (
          <Typography.Text className="text-text-secondary" variant="caption">
            {detail}
          </Typography.Text>
        ) : null}
      </View>
    </>
  );
  return (
    <View className="gap-2 py-2">
      <View className="flex-row items-center">
        {onOpen && (!transfer || (failed && transfer.operation === "download")) ? (
          <Pressable
            accessibilityHint={detail || undefined}
            accessibilityLabel={`Abrir ${file.name}`}
            className="min-h-12 flex-1 flex-row items-center gap-3"
            hitSlop={0}
            onPress={() => onOpen(file)}
          >
            {content}
          </Pressable>
        ) : (
          <View className="min-h-12 flex-1 flex-row items-center gap-3">{content}</View>
        )}
        {!transfer && onDownload ? (
          <IconButton
            accessibilityLabel={`Descargar ${file.name}`}
            icon="download"
            onPress={() => onDownload(file)}
            size="large"
          />
        ) : null}
        {running && canManageTransfer && onCancel ? (
          <IconButton
            accessibilityLabel={`Cancelar transferencia de ${file.name}`}
            icon="close"
            onPress={() => onCancel(file)}
            size="large"
          />
        ) : null}
        {!running && !readOnly && onRemove ? (
          <IconButton
            accessibilityLabel={`Quitar ${file.name}`}
            icon="delete"
            iconColor={theme.danger}
            onPress={() => onRemove(file)}
            size="large"
          />
        ) : null}
      </View>
      {running ? (
        <>
          <Typography.Text className="text-text-secondary" variant="caption">
            {progress === undefined
              ? `${label}…`
              : `${label} · ${Math.round(progress * 100)} %`}
          </Typography.Text>
          <Progress
            accessibilityLabel={`${label} ${file.name}`}
            indeterminate={progress === undefined}
            value={progress}
          />
        </>
      ) : null}
      {failed ? (
        <View className="flex-row items-center gap-2">
          <Typography.Text
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
            className="flex-1 text-danger"
            variant="bodySmall"
          >
            {transfer.message}
          </Typography.Text>
          {canManageTransfer && onRetry ? (
            <Pressable
              accessibilityLabel={`Reintentar ${file.name}`}
              className="min-h-12 justify-center px-2"
              hitSlop={0}
              onPress={() => onRetry(file)}
            >
              <Typography.Text className="text-text-accent" semibold variant="bodySmall">
                Reintentar
              </Typography.Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function Attachments<T extends AttachmentFile>({
  files,
  getTransfer,
  title = "Adjuntos",
  emptyLabel = "Sin archivos adjuntos",
  onAdd,
  maxFiles,
  previewCount = 3,
  className,
  testID,
  ...actions
}: AttachmentsProps<T>) {
  const [open, setOpen] = useState(false);
  const pending = useRef<string | null>(null);
  uniqueKeys(files, (file) => file.id, "Display.Attachments");
  if (!Number.isSafeInteger(previewCount) || previewCount < 1)
    throw new RangeError("previewCount must be a positive integer.");
  if (maxFiles !== undefined && (!Number.isSafeInteger(maxFiles) || maxFiles < 0))
    throw new RangeError("maxFiles must be a non-negative integer.");
  const limit = maxFiles !== undefined && files.length >= maxFiles;
  const canAdd = !actions.readOnly && onAdd;
  const hiddenFailure =
    getTransfer &&
    files.some(
      (file, index) => index >= previewCount && getTransfer(file)?.status === "failed",
    );
  const heading = `${title} (${files.length})`;
  return (
    <>
      <ListGroup
        action={canAdd && !limit ? { label: "Agregar", onPress: onAdd } : undefined}
        className={className}
        contentClassName="px-3"
        description={
          limit && canAdd ? `Límite de archivos alcanzado (${maxFiles})` : undefined
        }
        headerProps={{ className: "px-0 py-0" }}
        testID={testID}
        title={heading}
      >
        {files.length === 0 ? (
          <Typography.Text className="text-text-secondary py-4" variant="bodySmall">
            {emptyLabel}
          </Typography.Text>
        ) : null}
        {files.slice(0, previewCount).map((file) => (
          <Row key={file.id} {...actions} file={file} transfer={getTransfer?.(file)} />
        ))}
        {files.length > previewCount ? (
          <Pressable
            className="min-h-12 justify-center items-center"
            hitSlop={0}
            onPress={() => setOpen(true)}
          >
            <Typography.Text className="text-text-accent" semibold variant="bodySmall">
              {hiddenFailure
                ? `Revisar errores · Ver todos (${files.length})`
                : `Ver todos (${files.length})`}
            </Typography.Text>
          </Pressable>
        ) : null}
      </ListGroup>
      <Sheet
        onClose={() => setOpen(false)}
        onClosed={() => {
          const file = files.find((item) => item.id === pending.current);
          pending.current = null;
          if (file) actions.onOpen?.(file);
        }}
        scrollable={false}
        snapPoints={["90%"]}
        title={heading}
        visible={open}
      >
        <FlashList
          data={files}
          extraData={getTransfer}
          keyExtractor={(file) => file.id}
          ListEmptyComponent={<Typography.Text>{emptyLabel}</Typography.Text>}
          renderItem={({ item }) => (
            <Row
              {...actions}
              file={item}
              onOpen={
                actions.onOpen
                  ? (file) => {
                      pending.current = file.id;
                      setOpen(false);
                    }
                  : undefined
              }
              transfer={getTransfer?.(item)}
            />
          )}
        />
      </Sheet>
    </>
  );
}

export default Object.assign(Attachments, { Row, Thumbnail });
