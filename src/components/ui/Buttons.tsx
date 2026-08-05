import type {StyleProp, ViewStyle} from 'react-native';
import {Pressable, StyleSheet, Text} from 'react-native';
import {colors, radius, spacing} from '../../theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
};

function ActionButton({
  label,
  onPress,
  disabled = false,
  accessibilityLabel,
  style,
  variant,
}: ButtonProps & {variant: 'primary' | 'secondary'}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{disabled}}
      disabled={disabled}
      onPress={onPress}
      style={({pressed}) => [
        styles.base,
        variant === 'primary' ? styles.primary : styles.secondary,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}>
      <Text
        style={[
          styles.label,
          variant === 'primary' ? styles.primaryLabel : styles.secondaryLabel,
          disabled && styles.disabledLabel,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function PrimaryButton(props: ButtonProps) {
  return <ActionButton {...props} variant="primary" />;
}

export function SecondaryButton(props: ButtonProps) {
  return <ActionButton {...props} variant="secondary" />;
}

const styles = StyleSheet.create({
  base: {
    width: '100%',
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
    paddingHorizontal: spacing.lg,
  },
  primary: {
    backgroundColor: colors.text,
  },
  secondary: {
    backgroundColor: colors.surface,
  },
  disabled: {
    backgroundColor: colors.surfaceStrong,
  },
  pressed: {
    opacity: 0.76,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  primaryLabel: {
    color: colors.onPrimary,
  },
  secondaryLabel: {
    color: colors.text,
  },
  disabledLabel: {
    color: colors.textSubtle,
  },
});
