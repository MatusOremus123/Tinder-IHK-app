import {useCallback, useMemo, useState} from 'react';
import {
  Animated,
  Dimensions,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type {Apprenticeship, SwipeDirection} from '../types';
import {colors, radius, spacing} from '../theme';
import Card from './Card';

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const SWIPE_THRESHOLD = 0.25 * SCREEN_WIDTH;
const SWIPE_OUT_DURATION = 220;
const CONTROL_AREA_HEIGHT = 84;

type Props = {
  data: Apprenticeship[];
  savedIds?: string[];
  onSwipe?: (item: Apprenticeship, direction: SwipeDirection) => void;
  onOpenJob?: (item: Apprenticeship) => void;
};

function RejectIcon() {
  return (
    <View style={styles.rejectIcon}>
      <View style={[styles.rejectLine, styles.rejectLineForward]} />
      <View style={[styles.rejectLine, styles.rejectLineBack]} />
    </View>
  );
}

function SaveIcon() {
  return (
    <View style={styles.saveIcon}>
      <View style={[styles.saveLine, styles.saveLineShort]} />
      <View style={[styles.saveLine, styles.saveLineLong]} />
    </View>
  );
}

export default function SwipeDeck({
  data,
  savedIds = [],
  onSwipe,
  onOpenJob,
}: Props) {
  const [index, setIndex] = useState(0);
  const [position] = useState(() => new Animated.ValueXY());

  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH * 1.5, 0, SCREEN_WIDTH * 1.5],
    outputRange: ['-22deg', '0deg', '22deg'],
  });

  const saveOpacity = position.x.interpolate({
    inputRange: [0, SWIPE_THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const passOpacity = position.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const nextCardScale = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
    outputRange: [1, 0.96, 1],
    extrapolate: 'clamp',
  });

  const advance = useCallback(() => {
    position.setValue({x: 0, y: 0});
    setIndex(previous => (previous + 1) % data.length);
  }, [data.length, position]);

  const forceSwipe = useCallback(
    (direction: SwipeDirection) => {
      const x =
        direction === 'right' ? SCREEN_WIDTH * 1.5 : -SCREEN_WIDTH * 1.5;
      Animated.timing(position, {
        toValue: {x, y: 0},
        duration: SWIPE_OUT_DURATION,
        useNativeDriver: false,
      }).start(() => {
        const swiped = data[index];
        if (swiped) {
          onSwipe?.(swiped, direction);
        }
        advance();
      });
    },
    [advance, data, index, onSwipe, position],
  );

  const resetPosition = useCallback(() => {
    Animated.spring(position, {
      toValue: {x: 0, y: 0},
      friction: 6,
      useNativeDriver: false,
    }).start();
  }, [position]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 6,
        onPanResponderMove: (_, gesture) => {
          position.setValue({x: gesture.dx, y: gesture.dy});
        },
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dx > SWIPE_THRESHOLD) {
            forceSwipe('right');
          } else if (gesture.dx < -SWIPE_THRESHOLD) {
            forceSwipe('left');
          } else {
            resetPosition();
          }
        },
      }),
    [forceSwipe, position, resetPosition],
  );

  if (data.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>No jobs available</Text>
        <Text style={styles.emptyText}>Check back soon for new opportunities.</Text>
      </View>
    );
  }

  const activeItem = data[index];
  const nextIndex = (index + 1) % data.length;

  return (
    <View style={styles.deck}>
      {data.length > 1 ? (
        <Animated.View
          style={[
            styles.cardWrapper,
            styles.behind,
            styles.nonInteractive,
            {transform: [{scale: nextCardScale}]},
          ]}>
          <Card
            item={data[nextIndex]}
            isSaved={savedIds.includes(data[nextIndex].id)}
          />
        </Animated.View>
      ) : null}

      <Animated.View
        style={[
          styles.cardWrapper,
          {
            transform: [
              {translateX: position.x},
              {translateY: position.y},
              {rotate},
            ],
          },
        ]}
        {...panResponder.panHandlers}>
        <Animated.View
          style={[
            styles.swipeBadge,
            styles.saveBadge,
            styles.nonInteractive,
            {opacity: saveOpacity},
          ]}>
          <Text style={styles.saveBadgeText}>SAVE</Text>
        </Animated.View>
        <Animated.View
          style={[
            styles.swipeBadge,
            styles.passBadge,
            styles.nonInteractive,
            {opacity: passOpacity},
          ]}>
          <Text style={styles.passBadgeText}>PASS</Text>
        </Animated.View>

        <Card
          item={activeItem}
          isSaved={savedIds.includes(activeItem.id)}
          onPress={onOpenJob ? () => onOpenJob(activeItem) : undefined}
        />
      </Animated.View>

      <View style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Reject ${activeItem.title}`}
          onPress={() => forceSwipe('left')}
          style={({pressed}) => [
            styles.actionButton,
            styles.rejectButton,
            pressed && styles.actionPressed,
          ]}>
          <RejectIcon />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Save ${activeItem.title}`}
          onPress={() => forceSwipe('right')}
          style={({pressed}) => [
            styles.actionButton,
            styles.saveButton,
            pressed && styles.actionPressed,
          ]}>
          <SaveIcon />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  deck: {
    flex: 1,
  },
  cardWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: CONTROL_AREA_HEIGHT,
  },
  behind: {
    top: spacing.sm,
  },
  nonInteractive: {
    pointerEvents: 'none',
  },
  swipeBadge: {
    position: 'absolute',
    top: spacing.lg,
    zIndex: 10,
    borderWidth: 3,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.background,
  },
  saveBadge: {
    left: spacing.lg,
    borderColor: colors.primary,
    transform: [{rotate: '-12deg'}],
  },
  passBadge: {
    right: spacing.lg,
    borderColor: colors.danger,
    transform: [{rotate: '12deg'}],
  },
  saveBadgeText: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  passBadgeText: {
    color: colors.danger,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  controls: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: CONTROL_AREA_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  actionButton: {
    width: 60,
    height: 60,
    borderRadius: radius.section,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  rejectButton: {
    backgroundColor: colors.background,
    borderColor: colors.cardBorder,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  actionPressed: {
    transform: [{scale: 0.94}],
    opacity: 0.82,
  },
  rejectIcon: {
    width: 24,
    height: 24,
  },
  rejectLine: {
    position: 'absolute',
    top: 11,
    left: 1,
    width: 22,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: colors.text,
  },
  rejectLineForward: {
    transform: [{rotate: '45deg'}],
  },
  rejectLineBack: {
    transform: [{rotate: '-45deg'}],
  },
  saveIcon: {
    width: 26,
    height: 24,
  },
  saveLine: {
    position: 'absolute',
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.onPrimary,
  },
  saveLineShort: {
    left: 2,
    top: 13,
    width: 10,
    transform: [{rotate: '45deg'}],
  },
  saveLineLong: {
    right: 0,
    top: 10,
    width: 19,
    transform: [{rotate: '-45deg'}],
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 15,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 22,
  },
});
