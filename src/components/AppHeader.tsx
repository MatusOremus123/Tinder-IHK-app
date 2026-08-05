import {Pressable, StyleSheet, Text, View} from 'react-native';
import {colors, spacing} from '../theme';

type Props = {
  title?: string;
  onOpenMenu: () => void;
  onBack?: () => void;
};

function MenuIcon() {
  return (
    <View style={styles.menuIcon}>
      <View style={styles.menuLine} />
      <View style={styles.menuLine} />
      <View style={styles.menuLine} />
    </View>
  );
}

function BackIcon() {
  return (
    <View style={styles.backIcon}>
      <View style={[styles.backLine, styles.backLineTop]} />
      <View style={[styles.backLine, styles.backLineBottom]} />
    </View>
  );
}

export default function AppHeader({title, onOpenMenu, onBack}: Props) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          hitSlop={6}
          style={({pressed}) => [
            styles.iconButton,
            pressed && styles.pressed,
          ]}>
          <BackIcon />
        </Pressable>
      ) : (
        <View style={styles.iconSpacer} />
      )}

      {title ? <Text style={styles.title}>{title}</Text> : <View style={styles.title} />}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open menu"
        onPress={onOpenMenu}
        hitSlop={6}
        style={({pressed}) => [styles.iconButton, pressed && styles.pressed]}>
        <MenuIcon />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  title: {
    flex: 1,
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.45,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSpacer: {
    width: 8,
  },
  pressed: {
    opacity: 0.55,
  },
  menuIcon: {
    width: 22,
    gap: 4,
  },
  menuLine: {
    width: 22,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.text,
  },
  backIcon: {
    width: 22,
    height: 22,
    justifyContent: 'center',
  },
  backLine: {
    position: 'absolute',
    left: 2,
    width: 13,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.text,
  },
  backLineTop: {
    transform: [{rotate: '-45deg'}],
    top: 6,
  },
  backLineBottom: {
    transform: [{rotate: '45deg'}],
    bottom: 6,
  },
});
