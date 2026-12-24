import { cn } from "@sincpro/mobile-ui/theme/tw";
import { motion } from "@sincpro/mobile-ui/tokens/motion";
import { useReducedMotion } from "@sincpro/mobile-ui/utils/useReducedMotion";
import { useEffect, useState } from "react";
import { Animated, type DimensionValue, Easing, View, type ViewProps } from "react-native";

export interface SkeletonProps extends Omit<ViewProps, "children"> {
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  circle?: boolean;
  className?: string;
  animated?: boolean;
}

function usePulse(animated: boolean) {
  const reducedMotion = useReducedMotion();
  const shouldAnimate = animated && !reducedMotion;
  const [opacity] = useState(() => new Animated.Value(0.5));

  useEffect(() => {
    opacity.setValue(0.5);
    if (!shouldAnimate) return;
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: motion.duration.slow,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
          isInteraction: false,
        }),
        Animated.timing(opacity, {
          toValue: 0.5,
          duration: motion.duration.slow,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
          isInteraction: false,
        }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity, shouldAnimate]);

  return shouldAnimate ? opacity : 0.5;
}

function Skeleton({
  width = "100%",
  height = 16,
  radius = 8,
  circle = false,
  className,
  style,
  animated = true,
  ...props
}: SkeletonProps) {
  const opacity = usePulse(animated);
  const resolvedRadius = circle && typeof height === "number" ? height / 2 : radius;

  return (
    <Animated.View
      {...props}
      accessibilityElementsHidden
      className={cn("bg-bg-muted", className)}
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius: resolvedRadius }, style, { opacity }]}
    />
  );
}

export default Skeleton;

export interface SkeletonLayoutProps {
  variant: "form" | "list" | "record";
  rows?: number;
  animated?: boolean;
  accessibilityLabel?: string;
  className?: string;
  testID?: string;
}

export function SkeletonLayout({
  variant,
  rows = 3,
  animated = true,
  accessibilityLabel = "Cargando",
  className,
  testID,
}: SkeletonLayoutProps) {
  const opacity = usePulse(animated);
  const count = Number.isFinite(rows) ? Math.max(1, Math.min(12, Math.floor(rows))) : 3;
  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy: true }}
      accessible
      className={className}
      testID={testID}
    >
      <Animated.View
        accessibilityElementsHidden
        className="gap-4"
        importantForAccessibility="no-hide-descendants"
        style={{ opacity }}
      >
        {variant === "record" ? <View className="h-6 w-2/3 rounded bg-bg-muted" /> : null}
        {Array.from({ length: count }, (_, index) => (
          <View className="flex-row items-center gap-3" key={index}>
            {variant === "list" ? (
              <View className="h-10 w-10 rounded-full bg-bg-muted" />
            ) : null}
            <View className="flex-1 gap-2">
              <View
                className={cn(
                  "h-3 rounded bg-bg-muted",
                  variant === "list" ? "w-2/3" : "w-1/3",
                )}
              />
              <View
                className={cn(
                  "bg-bg-muted rounded",
                  variant === "form"
                    ? "h-12 rounded-lg"
                    : index % 2
                      ? "h-4 w-1/2"
                      : "h-4 w-3/4",
                )}
              />
            </View>
          </View>
        ))}
      </Animated.View>
    </View>
  );
}
