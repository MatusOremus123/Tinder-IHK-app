import {useCallback, useMemo, useState} from 'react';
import {
  Animated,
  Dimensions,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type {Apprenticeship, SwipeDirection} from '../types';
import {colors, spacing} from '../theme';
import Card from './Card';

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const SWIPE_THRESHOLD = 0.25 * SCREEN_WIDTH;
const SWIPE_OUT_DURATION = 220;

type Props = {
  data: Apprenticeship[];
  onSwipe?: (item: Apprenticeship, direction: SwipeDirection) => void;
};

/**
 * Tinder-style swipeable deck. The top card follows the drag gesture and
 * rotates; releasing past the threshold animates it off-screen and advances
 * to the next card. The deck loops endlessly — once the last card is swiped
 * it wraps back to the first. Uses only React Native core (Animated +
 * PanResponder).
 */
export default function SwipeDeck({data, onSwipe}: Props) {
  const [index, setIndex] = useState(0);
  // Lazy state initializer keeps a single stable Animated value across renders
  // while staying readable during render (unlike a ref, per react-hooks rules).
  const [position] = useState(() => new Animated.ValueXY());

  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH * 1.5, 0, SCREEN_WIDTH * 1.5],
    outputRange: ['-30deg', '0deg', '30deg'],
  });

  const likeOpacity = position.x.interpolate({
    inputRange: [0, SWIPE_THRESHOLD],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const nopeOpacity = position.x.interpolate({
    inputRange: [-SWIPE_THRESHOLD, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const nextCardScale = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
    outputRange: [1, 0.94, 1],
    extrapolate: 'clamp',
  });

  const advance = useCallback(() => {
    position.setValue({x: 0, y: 0});
    // Wrap around so the deck cycles through the listings forever.
    setIndex(prev => (prev + 1) % data.length);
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

  // Recreated only when the swipe callbacks change (i.e. when `index` advances),
  // so the handlers always see the current card without any ref indirection.
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 4,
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
    [forceSwipe, resetPosition, position],
  );

  if (data.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Keine Angebote verfügbar</Text>
        <Text style={styles.emptyText}>
          Schau später wieder vorbei — es kommen ständig neue
          Ausbildungsplätze dazu.
        </Text>
      </View>
    );
  }

  // Wraps around to the first card so a full-width stack always shows behind.
  const nextIndex = (index + 1) % data.length;

  return (
    <View style={styles.deck}>
      {/* Render the next card underneath for the stacked look. */}
      {data.length > 1 && (
        <Animated.View
          style={[
            styles.cardWrapper,
            styles.behind,
            {transform: [{scale: nextCardScale}]},
          ]}>
          <Card item={data[nextIndex]} />
        </Animated.View>
      )}

      {/* Top, draggable card. */}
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
        <Animated.View style={[styles.badge, styles.likeBadge, {opacity: likeOpacity}]}>
          <Text style={[styles.badgeText, {color: colors.like}]}>MATCH</Text>
        </Animated.View>
        <Animated.View style={[styles.badge, styles.nopeBadge, {opacity: nopeOpacity}]}>
          <Text style={[styles.badgeText, {color: colors.nope}]}>NÖ</Text>
        </Animated.View>

        <Card item={data[index]} />
      </Animated.View>
    </View>
  );
}

export type SwipeDeckHandle = {
  swipeLeft: () => void;
  swipeRight: () => void;
};

const styles = StyleSheet.create({
  deck: {
    flex: 1,
  },
  cardWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  behind: {
    // Slightly inset so the stacked card peeks out.
    top: spacing.sm,
  },
  badge: {
    position: 'absolute',
    top: spacing.xl,
    zIndex: 10,
    borderWidth: 3,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  likeBadge: {
    left: spacing.xl,
    borderColor: colors.like,
    transform: [{rotate: '-18deg'}],
  },
  nopeBadge: {
    right: spacing.xl,
    borderColor: colors.nope,
    transform: [{rotate: '18deg'}],
  },
  badgeText: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 2,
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
