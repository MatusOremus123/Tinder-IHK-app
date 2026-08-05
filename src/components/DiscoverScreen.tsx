import {StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {Apprenticeship, SwipeDirection} from '../types';
import {colors, spacing} from '../theme';
import AppHeader from './AppHeader';
import SwipeDeck from './SwipeDeck';

type Props = {
  jobs: Apprenticeship[];
  savedIds: string[];
  onSwipe: (job: Apprenticeship, direction: SwipeDirection) => void;
  onOpenJob: (job: Apprenticeship) => void;
  onOpenMenu: () => void;
};

export default function DiscoverScreen({
  jobs,
  savedIds,
  onSwipe,
  onOpenJob,
  onOpenMenu,
}: Props) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader title="Discover your fit" onOpenMenu={onOpenMenu} />
      <View style={styles.deckArea}>
        <SwipeDeck
          data={jobs}
          savedIds={savedIds}
          onSwipe={onSwipe}
          onOpenJob={onOpenJob}
        />
      </View>
      <Text style={styles.hint}>Swipe left to pass · right to save</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  deckArea: {
    flex: 1,
    marginHorizontal: spacing.lg,
  },
  hint: {
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
});
