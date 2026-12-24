import { FlashList } from "@shopify/flash-list";
import Sheet from "@sincpro/mobile-ui/Dialog/Dialog.Sheet";
import Icon from "@sincpro/mobile-ui/Display/Display.Icon";
import ListGroup from "@sincpro/mobile-ui/Display/Display.ListGroup";
import SearchBar from "@sincpro/mobile-ui/Navigation/Navigation.SearchBar";
import Pressable from "@sincpro/mobile-ui/primitives/Pressable";
import { Typography } from "@sincpro/mobile-ui/Typography";
import { uniqueKeys } from "@sincpro/mobile-ui/utils/keys";
import { matchesSearch } from "@sincpro/mobile-ui/utils/search";
import { type ReactNode, useRef, useState } from "react";
import { View } from "react-native";

export interface LineItemSummary {
  title: string;
  detail?: string;
  value?: string;
  error?: string;
}

export interface LineItemRowProps extends LineItemSummary {
  onEdit?: () => void;
  children?: ReactNode;
}

export interface LineItemsProps<T> {
  items: readonly T[];
  keyExtractor: (item: T) => string;
  getSummary: (item: T) => LineItemSummary;
  title?: string;
  previewCount?: number;
  emptyLabel?: string;
  readOnly?: boolean;
  onAdd?: () => void;
  onEdit?: (item: T) => void;
  renderControls?: (item: T) => ReactNode;
  footer?: ReactNode;
  testID?: string;
}

function Row({ title, detail, value, error, onEdit, children }: LineItemRowProps) {
  const content = (
    <>
      <View className="flex-1 gap-1">
        <Typography.Text semibold>{title}</Typography.Text>
        {detail ? (
          <Typography.Text className="text-text-secondary" variant="bodySmall">
            {detail}
          </Typography.Text>
        ) : null}
      </View>
      {value ? (
        <Typography.Text className="max-w-[45%]" semibold>
          {value}
        </Typography.Text>
      ) : null}
      {onEdit ? <Icon name="edit" size={18} /> : null}
    </>
  );
  const layout = "flex-row items-center gap-3 min-h-12 py-2";
  return (
    <View className="py-1">
      {onEdit ? (
        <Pressable
          accessibilityLabel={[`Editar ${title}`, detail, value].filter(Boolean).join(", ")}
          className={layout}
          hitSlop={0}
          onPress={onEdit}
        >
          {content}
        </Pressable>
      ) : (
        <View className={layout}>{content}</View>
      )}
      {error ? (
        <Typography.Text
          accessibilityRole="alert"
          className="text-danger pb-2"
          variant="bodySmall"
        >
          {error}
        </Typography.Text>
      ) : null}
      {children ? <View className="py-2">{children}</View> : null}
    </View>
  );
}

function LineItems<T>({
  items,
  keyExtractor,
  getSummary,
  title = "Líneas",
  emptyLabel = "Sin líneas",
  previewCount = 3,
  onAdd,
  onEdit,
  readOnly,
  renderControls,
  footer,
  testID,
}: LineItemsProps<T>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pending = useRef<string | null>(null);
  const keys = uniqueKeys(items, keyExtractor, "Form.LineItems");
  if (!Number.isSafeInteger(previewCount) || previewCount < 1)
    throw new RangeError("previewCount must be a positive integer.");
  const heading = `${title} (${items.length})`;
  const hiddenError = items.some(
    (item, index) => index >= previewCount && !!getSummary(item).error,
  );
  const results = query
    ? items.filter((item) => {
        const { title, detail, value, error } = getSummary(item);
        return matchesSearch(query, title, detail, value, error);
      })
    : items;
  const row = (item: T, inSheet: boolean) => (
    <Row
      {...getSummary(item)}
      onEdit={
        readOnly || !onEdit
          ? undefined
          : () => {
              if (!inSheet) return onEdit(item);
              pending.current = keyExtractor(item);
              setOpen(false);
            }
      }
    >
      {!readOnly && renderControls?.(item)}
    </Row>
  );
  return (
    <>
      <ListGroup
        action={!readOnly && onAdd ? { label: "Agregar", onPress: onAdd } : undefined}
        contentClassName="px-3"
        footer={footer}
        headerProps={{ className: "px-0 py-0" }}
        testID={testID}
        title={heading}
      >
        {!items.length ? (
          <Typography.Text className="text-text-secondary py-4">{emptyLabel}</Typography.Text>
        ) : null}
        {items.slice(0, previewCount).map((item, index) => (
          <View key={keys[index]}>{row(item, false)}</View>
        ))}
        {items.length > previewCount ? (
          <Pressable
            className="min-h-12 items-center justify-center"
            hitSlop={0}
            onPress={() => {
              setQuery("");
              setOpen(true);
            }}
          >
            <Typography.Text className="text-text-accent" semibold variant="bodySmall">
              {hiddenError
                ? `Revisar errores · Ver todas (${items.length})`
                : `Ver todas (${items.length})`}
            </Typography.Text>
          </Pressable>
        ) : null}
      </ListGroup>
      <Sheet
        onClose={() => setOpen(false)}
        onClosed={() => {
          const index = pending.current === null ? -1 : keys.indexOf(pending.current);
          pending.current = null;
          if (index >= 0 && !readOnly) onEdit?.(items[index]);
        }}
        scrollable={false}
        snapPoints={["90%"]}
        title={heading}
        visible={open}
      >
        <SearchBar accessibilityLabel="Buscar líneas" onChangeText={setQuery} value={query} />
        <FlashList
          data={results}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          keyExtractor={keyExtractor}
          ListEmptyComponent={
            <Typography.Text align="center" className="py-4">
              {query ? "Sin resultados" : emptyLabel}
            </Typography.Text>
          }
          maintainVisibleContentPosition={{ disabled: true }}
          renderItem={({ item }) => row(item, true)}
        />
      </Sheet>
    </>
  );
}

export default Object.assign(LineItems, { Row });
