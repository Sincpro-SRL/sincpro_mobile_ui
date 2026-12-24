import Button from "@sincpro/mobile-ui/Actions/Actions.Button";
import { Typography } from "@sincpro/mobile-ui/Typography";
import { View } from "react-native";

export interface DirtyActionsProps {
  onSave: () => void;
  onDiscard: () => void;
  saving?: boolean;
  /** A user-facing reason that prevents saving. Discard remains available. */
  blocked?: string;
  /** A failed save can be retried without losing the draft. */
  error?: string;
  saveLabel?: string;
  discardLabel?: string;
  testID?: string;
}

export default function DirtyActions({
  onSave,
  onDiscard,
  saving = false,
  blocked,
  error,
  saveLabel = "Guardar",
  discardLabel = "Descartar",
  testID,
}: DirtyActionsProps) {
  return (
    <View className="gap-2" testID={testID}>
      {blocked || error ? (
        <Typography.Text
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
          className="text-danger"
          variant="bodySmall"
        >
          {blocked || error}
        </Typography.Text>
      ) : null}
      <View className="flex-row flex-wrap gap-3">
        <Button
          className="grow basis-32"
          disabled={saving}
          onPress={onDiscard}
          title={discardLabel}
          variant="secondary"
        />
        <Button
          className="grow basis-32"
          disabled={!!blocked || saving}
          loading={saving}
          onPress={onSave}
          title={saveLabel}
        />
      </View>
    </View>
  );
}
