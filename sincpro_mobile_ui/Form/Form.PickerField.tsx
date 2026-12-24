import { FlashList } from "@shopify/flash-list";
import Button from "@sincpro/mobile-ui/Actions/Actions.Button";
import IconButton from "@sincpro/mobile-ui/Actions/Actions.IconButton";
import Sheet from "@sincpro/mobile-ui/Dialog/Dialog.Sheet";
import Icon from "@sincpro/mobile-ui/Display/Display.Icon";
import { ChoiceRow } from "@sincpro/mobile-ui/Form/choice-row";
import { inputTextStyle } from "@sincpro/mobile-ui/Form/input-text";
import Pressable from "@sincpro/mobile-ui/primitives/Pressable";
import { useTheme } from "@sincpro/mobile-ui/theme";
import { cn } from "@sincpro/mobile-ui/theme/tw";
import { Typography } from "@sincpro/mobile-ui/Typography";
import { matchesSearch, searchKey } from "@sincpro/mobile-ui/utils/search";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, TextInput, View } from "react-native";

export type PickerOption<T extends string | number> = {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
};

export type PickerFieldProps<T extends string | number> = {
  label: string;
  value: T | null;
  onChange: (value: T, option: PickerOption<T>) => void;
  /** Fixed options, filtered on the device by label and description. */
  options?: readonly PickerOption<T>[];
  /** Remote search (customers, products, Odoo name_search). Debounced; stale answers are dropped. */
  search?: (query: string) => Promise<readonly PickerOption<T>[]>;
  /** Shown for a value that is not in the current page of results. */
  selectedLabel?: string;
  selectedDescription?: string;
  /** Inspect the selected record, also available in read-only mode. */
  onOpen?: (value: T) => void;
  onClear?: () => void;
  /** Request a creation flow after the search sheet closes. */
  onCreate?: (query: string) => void;
  readOnly?: boolean;
  placeholder?: string;
  title?: string;
  searchPlaceholder?: string;
  emptyLabel?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
  testID?: string;
};

const SEARCH_DELAY_MS = 250;

/**
 * A field that opens a searchable list: the "selector" pattern every business
 * app repeats (customer, product, payment method). Local or remote options,
 * one virtualized list, the shared overlay sheet.
 */
function PickerField<T extends string | number>({
  label,
  value,
  onChange,
  options,
  search,
  selectedLabel,
  selectedDescription,
  onOpen,
  onClear,
  onCreate,
  readOnly = false,
  placeholder = "Seleccionar",
  title,
  searchPlaceholder = "Buscar…",
  emptyLabel = "Sin resultados",
  error,
  disabled = false,
  className,
  testID,
}: PickerFieldProps<T>) {
  const theme = useTheme();
  const creation = useRef<string | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [remote, setRemote] = useState<readonly PickerOption<T>[]>([]);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<string>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!open || !search) return;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const found = await search(query);

        if (!active) return;
        setFailure(undefined);
        setRemote(found);
        setLoading(false);
      } catch (cause) {
        if (!active) return;
        setFailure(
          cause instanceof Error && cause.message.trim()
            ? cause.message
            : "No se pudo buscar. Vuelve a intentarlo.",
        );
        setLoading(false);
      }
    }, SEARCH_DELAY_MS);
    return () => {
      clearTimeout(timer);
      active = false;
    };
  }, [open, query, search, attempt]);

  const results = useMemo(() => {
    if (search) return remote;
    return (options ?? []).filter((option) =>
      matchesSearch(query, option.label, option.description),
    );
  }, [options, query, remote, search]);

  const selected = options?.find((option) => option.value === value);
  const match = remote.find((option) => option.value === value);
  const current =
    value === null
      ? undefined
      : (selected?.label ?? selectedLabel ?? match?.label ?? String(value));
  const detail =
    value === null
      ? undefined
      : (selected?.description ?? selectedDescription ?? match?.description);
  const blocked = disabled || readOnly;
  const canCreate =
    onCreate &&
    !blocked &&
    !loading &&
    !failure &&
    query.trim() &&
    !results.some((option) => searchKey(option.label) === searchKey(query));

  const startSearch = () => {
    if (!search) return;
    setLoading(true);
    setFailure(undefined);
  };

  const updateQuery = (text: string) => {
    if (text === query) return;
    setQuery(text);
    startSearch();
  };

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  const choose = useCallback(
    (option: PickerOption<T>) => {
      onChange(option.value, option);
      setOpen(false);
      setQuery("");
    },
    [onChange],
  );

  const renderOption = useCallback(
    ({ item }: { item: PickerOption<T> }) => {
      return (
        <ChoiceRow
          description={item.description}
          disabled={blocked || item.disabled}
          label={item.label}
          look="list"
          onPress={() => choose(item)}
          selected={item.value === value}
        />
      );
    },
    [choose, value, blocked],
  );

  return (
    <View className={cn("gap-1", className)} testID={testID}>
      <Typography.Text className="text-text-primary" semibold variant="bodySmall">
        {label}
      </Typography.Text>
      <View className="flex-row items-center gap-1">
        {readOnly ? (
          <View className="flex-1 py-2">
            <Typography.Text>{current ?? "Sin selección"}</Typography.Text>
            {detail ? (
              <Typography.Text className="text-text-secondary" variant="bodySmall">
                {detail}
              </Typography.Text>
            ) : null}
          </View>
        ) : (
          <Pressable
            accessibilityHint="Abre la búsqueda de opciones"
            accessibilityLabel={`${label}: ${current ?? placeholder}`}
            accessibilityState={{ disabled, expanded: open }}
            accessibilityValue={detail ? { text: detail } : undefined}
            className="flex-1 flex-row items-center gap-3 rounded-lg border border-input bg-bg-card px-3 py-2 min-h-12"
            disabled={disabled}
            hitSlop={0}
            onPress={() => {
              setOpen(true);
              startSearch();
            }}
          >
            <View className="flex-1">
              <Typography.Text
                className={current ? "text-text-primary" : "text-text-tertiary"}
              >
                {current ?? placeholder}
              </Typography.Text>
              {detail ? (
                <Typography.Text className="text-text-secondary" variant="bodySmall">
                  {detail}
                </Typography.Text>
              ) : null}
            </View>
            <Icon color={theme.icon.secondary} name="search" size={18} />
          </Pressable>
        )}
        {value !== null && onOpen ? (
          <IconButton
            accessibilityLabel={`Abrir ${current}`}
            disabled={disabled}
            icon="next"
            onPress={() => onOpen(value)}
            size="large"
          />
        ) : null}
        {value !== null && !readOnly && onClear ? (
          <IconButton
            accessibilityLabel={`Quitar selección de ${label}`}
            disabled={disabled}
            icon="close"
            onPress={onClear}
            size="large"
          />
        ) : null}
      </View>
      {error ? (
        <Typography.Text accessibilityLiveRegion="polite" className="text-danger">
          {error}
        </Typography.Text>
      ) : null}
      <Sheet
        footer={
          canCreate ? (
            <Button
              onPress={() => {
                creation.current = query.trim();
                close();
              }}
              title={`Crear «${query.trim()}»`}
              variant="outline"
            />
          ) : undefined
        }
        onClose={close}
        onClosed={() => {
          const text = creation.current;
          creation.current = null;
          if (text && !blocked) onCreate?.(text);
        }}
        scrollable={false}
        snapPoints={["90%"]}
        testID={testID ? `${testID}-sheet` : undefined}
        title={title ?? label}
        visible={open}
      >
        <View style={{ flex: 1, gap: 8 }}>
          <TextInput
            accessibilityLabel={searchPlaceholder}
            autoCorrect={false}
            className="rounded-xl bg-bg-muted px-4 py-3"
            onChangeText={updateQuery}
            placeholder={searchPlaceholder}
            placeholderTextColor={theme.text.tertiary}
            returnKeyType="search"
            selectionColor={theme.primary}
            style={[inputTextStyle(), { color: theme.text.primary }]}
            testID={testID ? `${testID}-search` : undefined}
            underlineColorAndroid="transparent"
            value={query}
          />
          {loading ? <ActivityIndicator color={theme.primary} /> : null}
          {failure ? (
            <View className="items-center gap-2 py-4">
              <Typography.Text accessibilityRole="alert" className="text-danger">
                {failure}
              </Typography.Text>
              <Pressable
                accessibilityRole="button"
                className="min-h-12 justify-center px-4"
                onPress={() => {
                  startSearch();
                  setAttempt((n) => n + 1);
                }}
              >
                <Typography.Text className="text-text-accent" semibold>
                  Reintentar
                </Typography.Text>
              </Pressable>
            </View>
          ) : null}
          <FlashList
            data={loading || failure ? [] : results}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            keyExtractor={(option) => `${typeof option.value}:${option.value}`}
            ListEmptyComponent={
              loading || failure ? null : (
                <Typography.Text className="py-6 text-center text-text-tertiary">
                  {emptyLabel}
                </Typography.Text>
              )
            }
            maintainVisibleContentPosition={{ disabled: true }}
            renderItem={renderOption}
            style={{ flex: 1 }}
          />
        </View>
      </Sheet>
    </View>
  );
}

export default PickerField;
