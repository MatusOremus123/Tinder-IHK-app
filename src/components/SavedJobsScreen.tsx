import {useMemo, useState} from 'react';
import {Image} from 'expo-image';
import {Pressable, ScrollView, Share, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {Apprenticeship} from '../types';
import {colors, radius, spacing} from '../theme';
import AppHeader from './AppHeader';
import {PrimaryButton} from './ui/Buttons';

export type SavedSort = 'match' | 'salary' | 'deadline';

type Props = {
  jobs: Apprenticeship[];
  onOpenJob: (job: Apprenticeship) => void;
  onRemoveJob: (job: Apprenticeship) => void;
  onDiscover: () => void;
  onOpenMenu: () => void;
};

export function sortSavedJobs(
  jobs: Apprenticeship[],
  sort: SavedSort,
): Apprenticeship[] {
  const sorted = [...jobs];

  if (sort === 'match') {
    return sorted.sort((a, b) => b.matchScore - a.matchScore);
  }
  if (sort === 'salary') {
    return sorted.sort((a, b) => b.salaryMax - a.salaryMax);
  }
  return sorted.sort((a, b) => a.deadline.localeCompare(b.deadline));
}

export function buildPortfolioSummary(jobs: Apprenticeship[]): string {
  const entries = jobs.map(
    (job, index) =>
      `${index + 1}. ${job.title} · ${job.salaryRange} · ${job.matchScore}% match\n` +
      `${job.training.duration} · Next: ${job.nextStep}`,
  );

  return ['My apprenticeship portfolio', ...entries].join('\n\n');
}

function RemoveIcon() {
  return (
    <View style={styles.removeIcon}>
      <View style={[styles.removeLine, styles.removeLineForward]} />
      <View style={[styles.removeLine, styles.removeLineBack]} />
    </View>
  );
}

function SavedJobRow({
  job,
  onOpen,
  onRemove,
}: {
  job: Apprenticeship;
  onOpen: () => void;
  onRemove: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <View style={styles.row}>
      {imageFailed ? (
        <View style={styles.thumbnailFallback}>
          <View style={styles.thumbnailFallbackFrame} />
        </View>
      ) : (
        <Image
          source={job.image}
          style={styles.thumbnail}
          contentFit="cover"
          transition={120}
          accessibilityLabel={`${job.title} thumbnail`}
          onError={() => setImageFailed(true)}
        />
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open ${job.title} details`}
        onPress={onOpen}
        style={({pressed}) => [
          styles.rowContent,
          pressed && styles.rowContentPressed,
        ]}>
        <View style={styles.rowTop}>
          <View style={styles.rowCopy}>
            <Text style={styles.rowTitle} numberOfLines={1}>
              {job.title}
            </Text>
            <Text style={styles.rowMeta} numberOfLines={1}>
              {job.salaryRange} · {job.training.duration}
            </Text>
          </View>
          <Text style={styles.rowMatch}>{job.matchScore}%</Text>
        </View>
        <Text style={styles.nextStep} numberOfLines={1}>
          next: {job.nextStep.toLowerCase()}
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Remove ${job.title}`}
        onPress={onRemove}
        hitSlop={6}
        style={({pressed}) => [
          styles.removeButton,
          pressed && styles.removeButtonPressed,
        ]}>
        <RemoveIcon />
      </Pressable>
    </View>
  );
}

export default function SavedJobsScreen({
  jobs,
  onOpenJob,
  onRemoveJob,
  onDiscover,
  onOpenMenu,
}: Props) {
  const [sort, setSort] = useState<SavedSort>('match');
  const [shareError, setShareError] = useState<string>();
  const sortedJobs = useMemo(() => sortSavedJobs(jobs, sort), [jobs, sort]);

  const sharePortfolio = async () => {
    setShareError(undefined);
    try {
      await Share.share({
        title: 'My apprenticeship portfolio',
        message: buildPortfolioSummary(sortedJobs),
      });
    } catch {
      setShareError("Couldn't open sharing. Please try again.");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader onOpenMenu={onOpenMenu} />

      {jobs.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyMark}>
            <View style={styles.emptyMarkLine} />
          </View>
          <Text style={styles.emptyTitle}>Your picks will live here</Text>
          <Text style={styles.emptyBody}>
            Save a job from Discover to compare it and plan your next step.
          </Text>
          <PrimaryButton
            label="Discover jobs"
            onPress={onDiscover}
            style={styles.emptyAction}
          />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Your picks</Text>
            <Text style={styles.count}>
              {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'} saved
            </Text>
          </View>

          <View style={styles.sorts}>
            {(
              [
                ['match', 'Match'],
                ['salary', 'Salary'],
                ['deadline', 'Deadline'],
              ] as const
            ).map(([value, label]) => {
              const isSelected = sort === value;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityLabel={`Sort by ${label}`}
                  accessibilityState={{selected: isSelected}}
                  onPress={() => setSort(value)}
                  style={({pressed}) => [
                    styles.sortChip,
                    isSelected && styles.sortChipSelected,
                    pressed && styles.sortChipPressed,
                  ]}>
                  <Text
                    style={[
                      styles.sortLabel,
                      isSelected && styles.sortLabelSelected,
                    ]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.rows}>
            {sortedJobs.map(job => (
              <SavedJobRow
                key={job.id}
                job={job}
                onOpen={() => onOpenJob(job)}
                onRemove={() => onRemoveJob(job)}
              />
            ))}
          </View>

          {shareError ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {shareError}
            </Text>
          ) : null}

          <PrimaryButton
            label="Share Portfolio"
            accessibilityLabel="Share portfolio"
            onPress={sharePortfolio}
            style={styles.shareButton}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  count: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  sorts: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  sortChip: {
    minHeight: 34,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.textSubtle,
    borderRadius: radius.pill,
    paddingHorizontal: 13,
    backgroundColor: colors.background,
  },
  sortChipSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  sortChipPressed: {
    opacity: 0.7,
  },
  sortLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  sortLabelSelected: {
    color: colors.primary,
  },
  rows: {
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  row: {
    minHeight: 104,
    flexDirection: 'row',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.section,
    backgroundColor: colors.background,
  },
  thumbnail: {
    width: 94,
    height: '100%',
    backgroundColor: colors.surfaceStrong,
  },
  thumbnailFallback: {
    width: 94,
    minHeight: 102,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceStrong,
  },
  thumbnailFallbackFrame: {
    width: 30,
    height: 26,
    borderWidth: 2,
    borderColor: colors.textSubtle,
    borderRadius: 4,
  },
  rowContent: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
  },
  rowContentPressed: {
    backgroundColor: colors.surface,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  rowCopy: {
    flex: 1,
  },
  rowTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  rowMeta: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  rowMatch: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
  },
  nextStep: {
    color: colors.textMuted,
    fontSize: 11,
  },
  removeButton: {
    width: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: colors.cardBorder,
  },
  removeButtonPressed: {
    backgroundColor: colors.surface,
  },
  removeIcon: {
    width: 16,
    height: 16,
  },
  removeLine: {
    position: 'absolute',
    top: 7,
    left: 1,
    width: 14,
    height: 1.5,
    borderRadius: 1,
    backgroundColor: colors.textMuted,
  },
  removeLineForward: {
    transform: [{rotate: '45deg'}],
  },
  removeLineBack: {
    transform: [{rotate: '-45deg'}],
  },
  shareButton: {
    marginTop: 'auto',
    backgroundColor: colors.primary,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyMark: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 32,
    backgroundColor: colors.primarySoft,
  },
  emptyMarkLine: {
    width: 24,
    height: 14,
    borderLeftWidth: 3,
    borderBottomWidth: 3,
    borderColor: colors.primary,
    transform: [{rotate: '-45deg'}],
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  emptyBody: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  emptyAction: {
    marginTop: spacing.lg,
  },
});
