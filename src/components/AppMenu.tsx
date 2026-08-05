import {Modal, Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {colors, spacing} from '../theme';

type Props = {
  visible: boolean;
  savedCount: number;
  onClose: () => void;
  onDiscover: () => void;
  onSavedJobs: () => void;
  onProfile: () => void;
  onRetake: () => void;
  onClearSaved: () => void;
};

type MenuItemProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
};

function CloseIcon() {
  return (
    <View style={styles.closeIcon}>
      <View style={[styles.closeLine, styles.closeLineForward]} />
      <View style={[styles.closeLine, styles.closeLineBack]} />
    </View>
  );
}

function MenuItem({
  label,
  onPress,
  disabled = false,
  danger = false,
}: MenuItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{disabled}}
      disabled={disabled}
      onPress={onPress}
      style={({pressed}) => [
        styles.menuItem,
        pressed && !disabled && styles.menuItemPressed,
        disabled && styles.menuItemDisabled,
      ]}>
      <Text
        style={[
          styles.menuItemLabel,
          danger && styles.menuItemDanger,
          disabled && styles.menuItemLabelDisabled,
        ]}>
        {label}
      </Text>
      <View style={styles.chevron} />
    </Pressable>
  );
}

export default function AppMenu({
  visible,
  savedCount,
  onClose,
  onDiscover,
  onSavedJobs,
  onProfile,
  onRetake,
  onClearSaved,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close menu"
          onPress={onClose}
          style={styles.backdrop}
        />
        <SafeAreaView style={styles.drawer} edges={['top', 'bottom']}>
          <View style={styles.drawerHeader}>
            <Text style={styles.drawerTitle}>Menu</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close menu"
              onPress={onClose}
              style={({pressed}) => [
                styles.closeButton,
                pressed && styles.closeButtonPressed,
              ]}>
              <CloseIcon />
            </Pressable>
          </View>

          <View style={styles.menuItems}>
            <MenuItem label="Discover" onPress={onDiscover} />
            <MenuItem
              label={`Saved Jobs (${savedCount})`}
              onPress={onSavedJobs}
            />
            <MenuItem label="Profile" onPress={onProfile} />
            <MenuItem label="Retake Questionnaire" onPress={onRetake} />
          </View>

          <View style={styles.footer}>
            <MenuItem
              label="Clear Saved Jobs"
              onPress={onClearSaved}
              disabled={savedCount === 0}
              danger
            />
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
  },
  drawer: {
    width: '84%',
    maxWidth: 330,
    height: '100%',
    marginLeft: 'auto',
    backgroundColor: colors.background,
    ...Platform.select({
      web: {
        boxShadow: '-10px 0 20px rgba(17, 24, 39, 0.16)',
      },
      default: {
        shadowColor: colors.shadow,
        shadowOffset: {width: -10, height: 0},
        shadowOpacity: 0.16,
        shadowRadius: 20,
        elevation: 16,
      },
    }),
  },
  drawerHeader: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.cardBorder,
  },
  drawerTitle: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
  },
  closeButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonPressed: {
    opacity: 0.55,
  },
  closeIcon: {
    width: 20,
    height: 20,
  },
  closeLine: {
    position: 'absolute',
    top: 9,
    left: 1,
    width: 18,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.text,
  },
  closeLineForward: {
    transform: [{rotate: '45deg'}],
  },
  closeLineBack: {
    transform: [{rotate: '-45deg'}],
  },
  menuItems: {
    paddingTop: spacing.md,
  },
  menuItem: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  menuItemPressed: {
    backgroundColor: colors.surface,
  },
  menuItemDisabled: {
    opacity: 0.48,
  },
  menuItemLabel: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  menuItemDanger: {
    color: colors.danger,
  },
  menuItemLabelDisabled: {
    color: colors.textMuted,
  },
  chevron: {
    width: 8,
    height: 8,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: colors.textMuted,
    transform: [{rotate: '45deg'}],
  },
  footer: {
    marginTop: 'auto',
    paddingBottom: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.cardBorder,
  },
});
