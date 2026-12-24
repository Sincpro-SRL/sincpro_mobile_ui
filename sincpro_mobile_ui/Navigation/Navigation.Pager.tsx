import { AppBar } from "@sincpro/mobile-ui/Navigation/Navigation.AppBar";
import { cn } from "@sincpro/mobile-ui/theme/tw";
import { Typography } from "@sincpro/mobile-ui/Typography";
import { ActivityIndicator, View } from "react-native";

export interface PagerProps {
  /** One-based, like the visible counter. The host commits the next position. */
  position: number;
  total: number;
  onChange: (position: number) => void;
  loading?: boolean;
  disabled?: boolean;
  previousLabel?: string;
  nextLabel?: string;
  className?: string;
  testID?: string;
}

export default function Pager({
  position,
  total,
  onChange,
  loading = false,
  disabled = false,
  previousLabel = "Registro anterior",
  nextLabel = "Registro siguiente",
  className,
  testID,
}: PagerProps) {
  if (total === 0) return null;
  if (
    !Number.isSafeInteger(total) ||
    !Number.isSafeInteger(position) ||
    position < 1 ||
    position > total
  )
    throw new RangeError("Pager requires an integer position between 1 and total.");
  const blocked = disabled || loading;
  return (
    <View
      className={cn("flex-row items-center justify-center gap-3", className)}
      testID={testID}
    >
      <AppBar.Action
        accessibilityLabel={previousLabel}
        disabled={blocked || position === 1}
        icon="back"
        onPress={() => onChange(position - 1)}
      />
      <View className="flex-row items-center gap-2 shrink">
        {loading ? <ActivityIndicator accessibilityLabel="Cargando" /> : null}
        <Typography.Text
          accessibilityLabel={`${position} de ${total}`}
          accessibilityLiveRegion="polite"
          accessibilityState={{ busy: loading }}
          align="center"
          semibold
          style={{ fontVariant: ["tabular-nums"] }}
          variant="bodySmall"
        >
          {position} / {total}
        </Typography.Text>
      </View>
      <AppBar.Action
        accessibilityLabel={nextLabel}
        disabled={blocked || position === total}
        icon="next"
        onPress={() => onChange(position + 1)}
      />
    </View>
  );
}
