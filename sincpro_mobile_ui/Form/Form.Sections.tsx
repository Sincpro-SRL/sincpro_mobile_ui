import Sheet from "@sincpro/mobile-ui/Dialog/Dialog.Sheet";
import Badge from "@sincpro/mobile-ui/Display/Display.Badge";
import Icon from "@sincpro/mobile-ui/Display/Display.Icon";
import ErrorSummary, {
  type ErrorSummaryItem,
} from "@sincpro/mobile-ui/Form/Form.ErrorSummary";
import Pressable from "@sincpro/mobile-ui/primitives/Pressable";
import { Typography } from "@sincpro/mobile-ui/Typography";
import { uniqueKeys } from "@sincpro/mobile-ui/utils/keys";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { Keyboard, View } from "react-native";
import { KeyboardToolbar } from "react-native-keyboard-controller";

export interface FormSection {
  id: string;
  title: string;
  hint?: string;
  status?: string;
  errors?: readonly ErrorSummaryItem[];
}

export interface SectionsProps {
  sections: readonly FormSection[];
  children: ReactNode;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Called after the panel containing this error is visible. */
  onFocusError?: (fieldId: string) => void;
}

interface SectionsContext {
  sections: readonly FormSection[];
  current?: FormSection;
  errors: readonly ErrorSummaryItem[];
  select: (section: FormSection, fieldId?: string) => void;
  panelReady: (id: string) => void;
}

const Context = createContext<SectionsContext | null>(null);

function useSections() {
  const value = useContext(Context);
  if (!value) throw new Error("Form.Sections controls require Form.Sections.Root");
  return value;
}

/** For a custom section switcher or validation action inside Sections.Root. */
export function useFormSections() {
  const { sections, current, errors, select } = useSections();
  const goTo = (sectionId: string) => {
    const section = sections.find((item) => item.id === sectionId);
    if (section) select(section, section.errors?.[0]?.id);
  };
  const focusError = (fieldId: string) => {
    const section = sections.find((item) =>
      item.errors?.some((error) => error.id === fieldId),
    );
    if (section) select(section, fieldId);
  };
  return { sections, current, errors, goTo, focusError };
}

function Root({ sections, children, defaultValue, onChange, onFocusError }: SectionsProps) {
  uniqueKeys(sections, (section) => section.id, "Form.Sections");
  const errors = sections.flatMap((section) => section.errors ?? []);
  uniqueKeys(errors, (error) => error.id, "Form.Sections errors");
  const [selected, setSelected] = useState(defaultValue ?? sections[0]?.id);
  const current = sections.find((section) => section.id === selected) ?? sections[0];
  if (selected !== current?.id) setSelected(current?.id);
  const pending = useRef<{ sectionId: string; fieldId: string } | null>(null);

  const [ready, setReady] = useState<{ sectionId: string; fieldId: string }>();
  const focus = useEffectEvent((sectionId: string, fieldId: string) => {
    if (current?.id === sectionId && current.errors?.some((error) => error.id === fieldId))
      onFocusError?.(fieldId);
  });
  useEffect(() => {
    if (!ready) return;
    // After layout, let the closing sheet release its native focus before opening the IME.
    const frame = requestAnimationFrame(() => focus(ready.sectionId, ready.fieldId));
    return () => cancelAnimationFrame(frame);
  }, [ready]);

  const panelReady = (id: string) => {
    const target = pending.current;
    if (!target || target.sectionId !== id || current?.id !== id) return;
    pending.current = null;
    setReady(target);
  };

  const select = (section: FormSection, fieldId?: string) => {
    pending.current = fieldId ? { sectionId: section.id, fieldId } : null;
    if (current?.id === section.id) {
      panelReady(section.id);
      return;
    }
    setSelected(section.id);
    onChange?.(section.id);
  };
  return (
    <Context.Provider value={{ sections, current, errors, select, panelReady }}>
      {children}
    </Context.Provider>
  );
}

function errorCount(count: number) {
  return count === 1 ? "1 error" : `${count} errores`;
}

function Index({ title = "Secciones", testID }: { title?: string; testID?: string }) {
  const { sections, current, errors, goTo } = useFormSections();
  const [open, setOpen] = useState(false);
  const target = useRef<string | null>(null);
  if (!current || sections.length < 2) return null;
  const position = `${sections.indexOf(current) + 1} de ${sections.length}`;
  return (
    <>
      <Pressable
        accessibilityLabel={[
          `${title}: ${current.title}`,
          position,
          errors.length ? errorCount(errors.length) : null,
        ]
          .filter(Boolean)
          .join(", ")}
        accessibilityState={{ expanded: open }}
        className="flex-row items-center gap-3 rounded-lg border border-border-default bg-bg-card px-3 py-2"
        hitSlop={0}
        onPress={() => {
          Keyboard.dismiss();
          target.current = null;
          setOpen(true);
        }}
        style={{ minHeight: 48 }}
        testID={testID}
      >
        <View className="flex-1 gap-0.5">
          <Typography.Text className="text-text-secondary" variant="caption">
            {title} · {position}
          </Typography.Text>
          <Typography.Text semibold>{current.title}</Typography.Text>
        </View>
        {errors.length ? <Badge label={errorCount(errors.length)} variant="danger" /> : null}
        <Icon name="expand" size={20} />
      </Pressable>
      <Sheet
        onClose={() => setOpen(false)}
        onClosed={() => {
          const id = target.current;
          target.current = null;
          if (id) goTo(id);
        }}
        title={title}
        visible={open}
      >
        {sections.map((section) => {
          const selected = section.id === current.id;
          const count = section.errors?.length ?? 0;
          const status = count ? errorCount(count) : section.status;
          return (
            <Pressable
              accessibilityHint={section.hint}
              accessibilityLabel={[section.title, status].filter(Boolean).join(", ")}
              accessibilityState={{ selected }}
              className="flex-row items-center gap-3 border-b border-border-light py-3"
              hitSlop={0}
              key={section.id}
              onPress={() => {
                target.current = section.id;
                setOpen(false);
              }}
              style={{ minHeight: 48 }}
            >
              <View className="flex-1 gap-1">
                <Typography.Text semibold={selected}>{section.title}</Typography.Text>
                {section.hint ? (
                  <Typography.Text className="text-text-secondary" variant="bodySmall">
                    {section.hint}
                  </Typography.Text>
                ) : null}
              </View>
              {status ? <Badge label={status} variant={count ? "danger" : "info"} /> : null}
              {selected ? <Icon name="check" size={20} /> : null}
            </Pressable>
          );
        })}
      </Sheet>
    </>
  );
}

function Summary({ title }: { title?: string }) {
  const { errors, focusError } = useFormSections();
  return <ErrorSummary errors={errors} onSelectError={focusError} title={title} />;
}

function Panel({
  id,
  children,
  className,
  testID,
}: {
  id: string;
  testID?: string;
  children: ReactNode;
  className?: string;
}) {
  const { sections, current, panelReady } = useSections();
  if (!sections.some((section) => section.id === id)) return null;
  const hidden = current?.id !== id;
  return (
    <View
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
      onLayout={() => {
        // Keep listening at height zero so restoring the same bounds fires on Android.
        if (!hidden) panelReady(id);
      }}
      style={hidden ? { display: "none" } : undefined}
      testID={testID}
    >
      <KeyboardToolbar.Group>
        <View className={className}>{children}</View>
      </KeyboardToolbar.Group>
    </View>
  );
}

export const Sections = { Root, Index, Summary, Panel };
