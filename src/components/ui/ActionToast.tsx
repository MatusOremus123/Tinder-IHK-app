import {Ionicons} from '@expo/vector-icons';
import {Platform, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import type {ActionFeedback} from '../../types';
import {colors, radius, spacing} from '../../theme';

const HEADER_CLEARANCE = 64;

export default function ActionToast({feedback}: {feedback: ActionFeedback}) {
  const insets = useSafeAreaInsets();
  const isSaved = feedback.kind === 'saved';
  const accessibilityPrefix = isSaved ? 'Saved' : 'Removed';

  return (
    <View
      accessible
      accessibilityLabel={`${accessibilityPrefix}: ${feedback.message}`}
      accessibilityLiveRegion="polite"
      style={[
        styles.toast,
        {top: insets.top + HEADER_CLEARANCE},
      ]}>
      <Ionicons
        name={isSaved ? 'checkmark-circle' : 'remove-circle-outline'}
        color={isSaved ? colors.primary : colors.onPrimary}
        size={22}
      />
      <Text style={styles.message}>{feedback.message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    zIndex: 30,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.section,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.text,
    pointerEvents: 'none',
    ...Platform.select({
      web: {
        boxShadow: '0 5px 12px rgba(17, 24, 39, 0.18)',
      },
      default: {
        shadowColor: colors.shadow,
        shadowOffset: {width: 0, height: 5},
        shadowOpacity: 0.18,
        shadowRadius: 12,
        elevation: 8,
      },
    }),
  },
  message: {
    flex: 1,
    color: colors.onPrimary,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
  },
});
