import { FlashList } from "@shopify/flash-list";
import Button from "@sincpro/mobile-ui/Actions/Actions.Button";
import Sheet from "@sincpro/mobile-ui/Dialog/Dialog.Sheet";
import Checkbox from "@sincpro/mobile-ui/Form/Form.Checkbox";
import type { SelectOption } from "@sincpro/mobile-ui/Form/Form.Select";
import SearchBar from "@sincpro/mobile-ui/Navigation/Navigation.SearchBar";
import Pressable from "@sincpro/mobile-ui/primitives/Pressable";
import { Typography } from "@sincpro/mobile-ui/Typography";
import { attempt, errorMessage } from "@sincpro/mobile-ui/utils/async";
import { matchesSearch } from "@sincpro/mobile-ui/utils/search";
import { useRef, useState } from "react";
import { View } from "react-native";

export interface MultiSelectProps<T extends string | number> {
  label: string;
  options: readonly SelectOption<T>[];
  value: readonly T[];
  onChange: (values: T[]) => void | Promise<void>;
  /** Change only editable matches of the current search. */
  bulkActions?: boolean;
  disabled?: boolean;
  placeholder?: string;
  error?: string;
  testID?: string;
}

export default function MultiSelect<T extends string | number>({
  label,
  options,
  value,
  onChange,
  bulkActions = false,
  disabled,
  placeholder = "Seleccionar…",
  error,
  testID,
}: MultiSelectProps<T>) {
  const [draft, setDraft] = useState<Set<T> | null>(null);
  const [query, setQuery] = useState("");
  const [failure, setFailure] = useState<string>();
  const [pending, setPending] = useState(false);
  const saving = useRef(false);
  const [selectedOnly, setSelectedOnly] = useState(false);
  const visible = draft
    ? options.filter(
        (option) =>
          (!selectedOnly || draft.has(option.value)) &&
          matchesSearch(query, option.label, option.description, String(option.value)),
      )
    : [];
  const editable = bulkActions ? visible.filter((option) => !option.disabled) : [];
  const allSelected = editable.every((option) => draft?.has(option.value));
  const summary =
    value.length === 0
      ? placeholder
      : value.length === 1
        ? (options.find((option) => option.value === value[0])?.label ?? String(value[0]))
        : `${value.length} seleccionados`;
  const apply = async () => {
    if (!draft || disabled || saving.current) return;
    saving.current = true;
    setPending(true);
    setFailure(undefined);
    const result = await attempt(async () => onChange([...draft]));
    saving.current = false;
    setPending(false);
    if (result.ok) setDraft(null);
    else setFailure(errorMessage(result.error, "No se pudo guardar la selección."));
  };
  return (
    <View className="gap-1" testID={testID}>
      <Typography.Text semibold variant="bodySmall">
        {label}
      </Typography.Text>
      <Pressable
        accessibilityLabel={`${label}: ${summary}`}
        accessibilityRole="button"
        accessibilityState={{ disabled, expanded: !!draft }}
        className="min-h-12 justify-center rounded-lg border border-input bg-bg-card px-3"
        disabled={disabled}
        onPress={() => {
          setDraft(new Set(value));
          setQuery("");
          setSelectedOnly(false);
          setFailure(undefined);
        }}
      >
        <Typography.Text>{summary}</Typography.Text>
      </Pressable>
      {error ? (
        <Typography.Text accessibilityRole="alert" className="text-danger">
          {error}
        </Typography.Text>
      ) : null}
      <Sheet
        dismissible={!pending}
        footer={
          <View className="gap-2">
            {failure ? (
              <Typography.Text accessibilityRole="alert" className="text-danger">
                {failure}
              </Typography.Text>
            ) : null}
            <Button
              disabled={disabled || pending}
              loading={pending}
              onPress={apply}
              title={`Aplicar (${draft?.size ?? 0})`}
            />
          </View>
        }
        onClose={() => {
          if (!saving.current) setDraft(null);
        }}
        scrollable={false}
        snapPoints={["90%"]}
        title={label}
        visible={!!draft}
      >
        {draft ? (
          <View className="flex-1 gap-2">
            <SearchBar
              accessibilityLabel="Buscar opciones"
              onChangeText={setQuery}
              value={query}
            />
            {bulkActions ? (
              <View className="flex-row flex-wrap justify-between">
                <Pressable
                  accessibilityState={{ selected: selectedOnly }}
                  className="min-h-12 justify-center"
                  hitSlop={0}
                  onPress={() => setSelectedOnly(!selectedOnly)}
                >
                  <Typography.Text className="text-text-accent" semibold variant="bodySmall">
                    {selectedOnly ? "Ver todas" : `Elegidas (${draft.size})`}
                  </Typography.Text>
                </Pressable>
                {editable.length > 0 ? (
                  <Pressable
                    className="min-h-12 justify-center"
                    disabled={pending || disabled}
                    hitSlop={0}
                    onPress={() => {
                      const next = new Set(draft);
                      for (const option of editable) {
                        if (allSelected) next.delete(option.value);
                        else next.add(option.value);
                      }
                      setDraft(next);
                      setFailure(undefined);
                    }}
                  >
                    <Typography.Text
                      className="text-text-accent"
                      semibold
                      variant="bodySmall"
                    >
                      {`${allSelected ? "Desmarcar" : "Marcar"} resultados (${editable.length})`}
                    </Typography.Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}
            <FlashList
              data={visible}
              extraData={draft}
              keyboardDismissMode="on-drag"
              keyboardShouldPersistTaps="handled"
              keyExtractor={(item) => `${typeof item.value}:${item.value}`}
              ListEmptyComponent={
                <Typography.Text align="center">
                  {query
                    ? "Sin resultados"
                    : selectedOnly
                      ? "Sin opciones elegidas."
                      : "No hay opciones disponibles."}
                </Typography.Text>
              }
              maintainVisibleContentPosition={{ disabled: true }}
              renderItem={({ item }) => (
                <Checkbox
                  disabled={item.disabled || pending || disabled}
                  isChecked={draft.has(item.value)}
                  mainText={item.label}
                  onCheck={(checked) => {
                    setFailure(undefined);
                    setDraft((current) => {
                      if (!current) return null;
                      const next = new Set(current);
                      if (checked) next.add(item.value);
                      else next.delete(item.value);
                      return next;
                    });
                  }}
                  subText={item.description}
                />
              )}
            />
          </View>
        ) : null}
      </Sheet>
    </View>
  );
}
