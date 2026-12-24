import type { IconName } from "@sincpro/mobile-ui/Display";
import { CountBadge } from "@sincpro/mobile-ui/Display/count-badge";
import GradientSurface, {
  type GradientPoint,
  type GradientPreset,
} from "@sincpro/mobile-ui/Display/Display.GradientSurface";
import Icon from "@sincpro/mobile-ui/Display/Display.Icon";
import { Pattern, type PatternKind } from "@sincpro/mobile-ui/Display/Display.Pattern";
import Pressable from "@sincpro/mobile-ui/primitives/Pressable";
import { useTheme } from "@sincpro/mobile-ui/theme";
import { ON_DARK_SURFACE } from "@sincpro/mobile-ui/theme/on-dark-surface";
import { cn } from "@sincpro/mobile-ui/theme/tw";
import { Typography } from "@sincpro/mobile-ui/Typography";
import type { ReactNode } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

/** Fallback for the `tone="dark"` hero surface when the theme has no `bg.inverse` token. */
const HERO_DARK_FALLBACK = "#0E1714";

export interface AppBarActionProps {
  /** Ionicon name. Optional when `label` is set (text-only CTA). */
  icon?: IconName;
  /** Text label → renders a pill CTA ("Editar", "Nuevo", "Guardar") instead of an icon circle. */
  label?: string;
  onPress: () => void;
  badge?: string | number;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
  /** `tinted` highlights (primary action); `plain` is the neutral contained default. */
  tone?: "plain" | "tinted";
  /** Render for a dark surface (translucent light button + light icon). */
  onDark?: boolean;
  /** Drop the contained surface → bare icon/text (iOS-style plain back/action). */
  bare?: boolean;
  testID?: string;
}

/**
 * "Contained" icon-button for the AppBar: circular touch area with a subtle surface
 * (merge of Material 3 state-layer + iOS 26 contained button). Optional badge.
 * With `label`, renders a text pill CTA instead (for "Editar"/"Nuevo"/"Guardar").
 */
function AppBarAction({
  icon,
  label,
  onPress,
  badge,
  disabled = false,
  loading = false,
  accessibilityLabel,
  tone = "plain",
  onDark = false,
  bare = false,
  testID,
}: AppBarActionProps) {
  const theme = useTheme();
  const blocked = disabled || loading;
  const bg = bare
    ? "transparent"
    : onDark
      ? ON_DARK_SURFACE.glass
      : tone === "tinted"
        ? theme.accent // solid brand-gold squircle (FAB-style)
        : theme.bg.card;
  const iconColor =
    tone === "tinted"
      ? theme.text.onAccent // dark token on green surface
      : onDark
        ? ON_DARK_SURFACE.ink // always white on tone="dark"/gradient surfaces; icon.inverse flips dark in dark-mode
        : theme.icon.primary;
  // Plain (white) squircle gets a hairline so it reads as a contained button on a light bar.
  const showBorder = !bare && !onDark && tone !== "tinted";

  // Labeled (text) action → a pill CTA. Distinct from the icon-only circle; use for
  // primary/secondary header actions like "Editar", "Nuevo", "Guardar".
  if (label) {
    return (
      <Pressable
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityRole="button"
        accessibilityState={{ disabled: blocked, busy: loading }}
        className="flex-row items-center justify-center gap-1.5"
        disabled={blocked}
        hitSlop={6}
        onPress={onPress}
        style={{
          minHeight: 48,
          minWidth: 48,
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: 999,
          backgroundColor: bg,
          opacity: disabled && !loading ? 0.5 : 1,
          ...(showBorder ? { borderWidth: 1, borderColor: theme.border.light } : null),
        }}
        testID={testID}
      >
        {loading ? (
          <ActivityIndicator color={iconColor} />
        ) : icon ? (
          <Icon color={iconColor} name={icon} size={16} />
        ) : null}
        <Typography.Text
          semibold
          style={{ color: iconColor, flexShrink: 1 }}
          variant="bodySmall"
        >
          {label}
        </Typography.Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled: blocked, busy: loading }}
      className="items-center justify-center"
      disabled={blocked}
      hitSlop={6}
      onPress={onPress}
      style={{
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: bg,
        opacity: disabled && !loading ? 0.5 : 1,
        ...(showBorder ? { borderWidth: 1, borderColor: theme.border.light } : null),
      }}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator color={iconColor} />
      ) : (
        <Icon color={iconColor} name={icon ?? "circle"} size={bare ? 24 : 20} />
      )}
      {!loading && badge != null ? (
        <CountBadge anchor={{ top: -4, right: -4 }} count={badge} />
      ) : null}
    </Pressable>
  );
}

export interface AppBarProps {
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  leading?: ReactNode;
  actions?: ReactNode;
  subheader?: ReactNode;
  variant?: "default" | "large" | "center";
  /**
   * Surface tone:
   * - `default` — tokenized light card.
   * - `dark` — always-dark hero (light text + light contained actions).
   * - `gradient` — brand-accent gradient hero for greeting headers ("Buenos días, …"),
   *   with dark text via `text.onAccent` (reads `theme.gradient.accent`).
   */
  tone?: "default" | "dark" | "gradient";
  /** [large variant] Show a left vertical accent bar beside the large title. */
  accentBar?: boolean;
  /** Back button style: `contained` (circular surface) or `plain` (bare iOS chevron). */
  backVariant?: "contained" | "plain";
  border?: boolean;
  /** Reserves the status-bar space (insets.top). `false` to embed/demo. */
  safeArea?: boolean;
  /**
   * [large variant] Extra top padding (px) above the large title row.
   * Default is 8. Use ~16–24 on root/home screens without a back button.
   */
  topSpacing?: number;
  /**
   * Decorative gradient + texture surface. When set, automatically renders white text/icons
   * (no need to also set `tone="dark"`). Overrides the solid `tone` background.
   *
   * Preset: `background={{ surface: "mesh" }}`
   * Custom: `background={{ colors: ["#4A3100", "#C9A84C", "#8B6914", "#F0D060"] }}`
   * With texture: `background={{ surface: "night-green", pattern: "dots" }}`
   */
  background?: AppBarBackground;
  /**
   * Visual treatment at the bottom edge of the AppBar.
   * - `"line"` — hairline border separator (default for light-surface variants)
   * - `"shadow"` — drop-shadow only, no border (floating/elevated feel)
   * - `"rounded"` — rounded bottom corners (24 px); gradient is clipped inside
   * - `"wave"` — inverse-arc cutout: page-bg arch at the bottom creates a wave illusion
   * - `"none"` — hard edge, no decoration
   */
  bottomDivider?: "none" | "line" | "shadow" | "rounded" | "wave";
  className?: string;
  testID?: string;
}

/**
 * Gradient + texture surface descriptor for AppBar headers.
 * Pass as the `background` prop — white text/icons are activated automatically.
 */
export interface AppBarBackground {
  /** Named gradient preset: `"warm"` (default), or `"brand"` (themeable). Legacy
   * `"mesh" | "neon-teal" | "night-green" | "emerald"` presets still work but are deprecated. */
  surface?: GradientPreset;
  /** Custom color stops — overrides `surface`. Minimum 2 colors. */
  colors?: readonly [string, string, ...string[]];
  /** Gradient start point. Default: top-left `{ x: 0, y: 0 }`. */
  start?: GradientPoint;
  /** Gradient end point. Default: bottom-right `{ x: 1, y: 1 }`. */
  end?: GradientPoint;
  /** SVG texture overlay kind. */
  pattern?: PatternKind;
  /** Texture opacity (0–1). Default 0.18. */
  patternOpacity?: number;
  /**
   * Text and icon color rendered over this gradient surface.
   * Defaults to `"#FFFFFF"` since gradient AppBar surfaces are typically dark.
   * Pass a dark color (e.g. `theme.text.primary`) for light-colored gradients.
   */
  textColor?: string;
  /**
   * SVG texture pattern tint color. Defaults to `"#FFFFFF"`.
   * Override when using a light gradient that needs a dark dot/grid texture.
   */
  patternColor?: string;
}

/**
 * Flat, modern top bar (merge of Material 3 + iOS 26): tokenized surface, left-aligned
 * title + subtitle, **contained** icon-buttons (back and actions with a circular area),
 * a `subheader` slot (for SearchBar/Segmented below the title), and a `large` variant.
 * Replaces the gradient look of `Navigation.Header`/`ScreenHeader`.
 */
function AppBar({
  title,
  subtitle,
  onBack,
  leading,
  actions,
  subheader,
  variant = "default",
  tone = "default",
  accentBar = false,
  backVariant = "contained",
  border = true,
  safeArea = true,
  topSpacing,
  background,
  bottomDivider,
  className,
  testID,
}: AppBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const centered = variant === "center";
  const large = variant === "large";
  const dark = tone === "dark";
  const gradient = tone === "gradient";
  const hasBackground = !!background;
  // Large variant: back/leading + actions all live ON the big-title row (single cohesive
  // block — no separate top toolbar that would push the title to a new line). The compact
  // top toolbar is only for default/center.
  const largeHasNav = large && (!!onBack || !!leading);
  const showTopBar = !large;
  // Colored = any rich surface. `background` alone activates colored mode (white text/icons).
  const colored = dark || gradient || hasBackground;
  // gradient (brand gold) → dark text via onAccent. background → textColor prop (default white, since
  // gradient surfaces are dark). dark tone → white always. text.inverse is NOT used here: it flips to
  // near-black in dark-mode themes (semantic: "text on light surfaces"), wrong for dark gradient AppBars.
  const onColoredText =
    gradient && !hasBackground
      ? theme.text.onAccent
      : hasBackground
        ? (background?.textColor ?? ON_DARK_SURFACE.ink)
        : ON_DARK_SURFACE.ink;
  const titleStyle = colored ? { color: onColoredText } : undefined;
  const subtitleStyle =
    gradient && !hasBackground
      ? { color: theme.text.onAccent, opacity: 0.72 }
      : colored
        ? { color: ON_DARK_SURFACE.muted }
        : undefined;

  // Large variant on a plain surface should feel like the page itself (no card surface, no
  // hairline). Compact variants (default/center) keep the card surface for detail screens.
  const largePlain = large && !colored;
  // bottomDivider controls the bottom edge decoration. When not set, fall back to the
  // legacy border prop (hairline for default/center on plain surfaces).
  const showBorder = bottomDivider
    ? bottomDivider === "line"
    : !colored && !largePlain && border;
  const showRounded = bottomDivider === "rounded";
  const showShadow = bottomDivider === "shadow";
  const showWave = bottomDivider === "wave";

  return (
    <View
      className={cn(
        colored ? "" : largePlain ? "bg-bg-page" : "bg-bg-card",
        showBorder && "border-b border-border-light",
        className,
      )}
      style={{
        paddingTop: safeArea ? insets.top : 0,
        // dark tone without a background → solid inverse bg; background prop → GradientSurface handles it
        ...(dark && !hasBackground
          ? { backgroundColor: theme.bg.inverse ?? HERO_DARK_FALLBACK }
          : null),
        ...(showRounded
          ? { borderBottomLeftRadius: 24, borderBottomRightRadius: 24, overflow: "hidden" }
          : null),
        ...(showShadow ? theme.shadow.md : null),
      }}
      testID={testID}
    >
      {/* background prop: custom colors > named preset */}
      {hasBackground ? (
        <GradientSurface
          colors={background.colors}
          end={background.end}
          padding="none"
          preset={background.surface ?? "warm"}
          radius="none"
          start={background.start}
          style={StyleSheet.absoluteFill}
        />
      ) : gradient ? (
        <GradientSurface
          colors={theme.gradient.accent as readonly [string, string, ...string[]]}
          padding="none"
          radius="none"
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {/* Texture overlay on top of the gradient surface */}
      {background?.pattern ? (
        <Pattern
          color={background.patternColor ?? ON_DARK_SURFACE.ink}
          kind={background.pattern}
          opacity={background.patternOpacity ?? 0.18}
        />
      ) : null}
      {showTopBar ? (
        <View className="flex-row items-center px-3 gap-2 min-h-[56px]">
          <View className="flex-row items-center gap-2" style={{ minWidth: 38 }}>
            {onBack ? (
              <AppBarAction
                accessibilityLabel="Volver"
                bare={backVariant === "plain"}
                icon="back"
                onDark={dark || gradient || hasBackground}
                onPress={onBack}
              />
            ) : null}
            {leading}
          </View>

          <View className={cn("flex-1", centered && "items-center")}>
            {title ? (
              <Typography.Text
                accessibilityRole="header"
                className={colored ? "" : "text-text-primary"}
                semibold
                style={titleStyle}
                variant="subtitle"
              >
                {title}
              </Typography.Text>
            ) : null}
            {subtitle ? (
              <Typography.Text
                className={colored ? "" : "text-text-secondary"}
                style={subtitleStyle}
                variant="caption"
              >
                {subtitle}
              </Typography.Text>
            ) : null}
          </View>

          <View className="flex-row items-center justify-end gap-2" style={{ minWidth: 38 }}>
            {actions}
          </View>
        </View>
      ) : null}

      {large && title ? (
        <View
          className={cn("flex-row px-4 pb-3", largeHasNav ? "items-center gap-2" : "")}
          style={{ paddingTop: topSpacing != null ? topSpacing : 8 }}
        >
          {/* back/leading inline with the big title — no extra row, no line break above it */}
          {onBack ? (
            <AppBarAction
              accessibilityLabel="Volver"
              bare={backVariant === "plain"}
              icon="back"
              onDark={dark || gradient || hasBackground}
              onPress={onBack}
            />
          ) : null}
          {leading}
          {accentBar && !largeHasNav ? (
            <View
              style={{
                width: 4,
                marginRight: 10,
                marginVertical: 2,
                borderRadius: 999,
                backgroundColor: theme.accent,
              }}
            />
          ) : null}
          <View className="flex-1">
            <Typography.Text
              accessibilityRole="header"
              className={colored ? "" : "text-text-primary"}
              style={titleStyle}
              variant="h2"
            >
              {title}
            </Typography.Text>
            {subtitle ? (
              <Typography.Text
                className={colored ? "" : "text-text-secondary"}
                style={subtitleStyle}
                variant="bodySmall"
              >
                {subtitle}
              </Typography.Text>
            ) : null}
          </View>
          {actions ? (
            <View
              className={cn(
                "flex-row items-center justify-end gap-2 pl-2",
                largeHasNav ? "" : "self-center",
              )}
            >
              {actions}
            </View>
          ) : null}
        </View>
      ) : null}

      {subheader ? <View className="px-3 pb-3 pt-0.5">{subheader}</View> : null}
      {/* Wave: page-bg inverse-arc that cuts into the bottom of the hero */}
      {showWave ? (
        <View
          style={{
            height: 24,
            backgroundColor: theme.bg.page,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
          }}
        />
      ) : null}
    </View>
  );
}

const AppBarWithAction = Object.assign(AppBar, { Action: AppBarAction });

export default AppBarWithAction;
export { AppBarWithAction as AppBar };
