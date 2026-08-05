import {useState} from 'react';
import {Image} from 'expo-image';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {Apprenticeship} from '../types';
import {colors, radius, spacing} from '../theme';
import AppHeader from './AppHeader';
import {PrimaryButton, SecondaryButton} from './ui/Buttons';
import TagList from './ui/TagList';

type Props = {
  job: Apprenticeship;
  isSaved: boolean;
  onToggleSaved: (job: Apprenticeship) => void;
  onBack: () => void;
  onOpenMenu: () => void;
};

type InfoRowProps = {
  label: string;
  value: string;
  isLast?: boolean;
};

function InfoRow({label, value, isLast = false}: InfoRowProps) {
  return (
    <View style={[styles.infoRow, isLast && styles.infoRowLast]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

export default function JobDetailScreen({
  job,
  isSaved,
  onToggleSaved,
  onBack,
  onOpenMenu,
}: Props) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader onBack={onBack} onOpenMenu={onOpenMenu} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          {imageFailed ? (
            <View style={styles.imageFallback}>
              <View style={styles.imageFallbackFrame} />
              <Text style={styles.imageFallbackText}>Photo unavailable</Text>
            </View>
          ) : (
            <Image
              source={job.image}
              style={styles.heroImage}
              contentFit="cover"
              transition={180}
              accessibilityLabel={`${job.title} workplace`}
              onError={() => setImageFailed(true)}
            />
          )}
        </View>

        <View style={styles.summary}>
          <View style={styles.summaryCopy}>
            <Text style={styles.title}>{job.title}</Text>
            <Text style={styles.category}>{job.category}</Text>
          </View>
          <View style={styles.matchBlock}>
            <Text style={styles.matchScore}>{job.matchScore}%</Text>
            <Text style={styles.matchLabel}>match</Text>
          </View>
        </View>

        <Text style={styles.groupHeading}>Salary progression</Text>
        <View style={styles.salaryGrid}>
          {job.salaryProgression.map((stage, index) => (
            <View
              key={stage.label}
              style={[
                styles.salaryStage,
                index === 0 && styles.salaryStageActive,
              ]}>
              <Text style={styles.salaryStageLabel}>{stage.label}</Text>
              <Text style={styles.salaryStageAmount}>{stage.amount}</Text>
            </View>
          ))}
        </View>

        <Section title="About">
          <Text style={styles.bodyText}>{job.about}</Text>
        </Section>

        <Section title="Training">
          <InfoRow label="Duration" value={job.training.duration} />
          <InfoRow label="School" value={job.training.school} />
          <InfoRow label="Training pay" value={job.training.pay} isLast />
        </Section>

        <Section title="Day to day">
          <InfoRow label="Setting" value={job.dayToDay.setting} />
          <InfoRow label="Team" value={job.dayToDay.team} />
          <InfoRow label="Physical" value={job.dayToDay.physical} isLast />
        </Section>

        <Section title="Traits">
          <TagList items={job.traits} />
        </Section>

        <Section title="Career paths">
          <TagList items={job.careerPaths} />
          <Text style={styles.longTerm}>Long term: {job.longTerm}</Text>
        </Section>

        <Section title="Qualifications">
          <InfoRow label="Language" value={job.qualifications.language} />
          <InfoRow
            label="School degree"
            value={job.qualifications.schoolDegree}
            isLast
          />
        </Section>

        <View style={styles.actions}>
          <PrimaryButton
            label={isSaved ? 'Remove from Saved Jobs' : 'Add to Saved Jobs'}
            accessibilityLabel={
              isSaved
                ? `Remove ${job.title} from saved jobs`
                : `Add ${job.title} to saved jobs`
            }
            onPress={() => onToggleSaved(job)}
          />
          <SecondaryButton label="Show me later" onPress={onBack} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.lg,
  },
  hero: {
    height: 265,
    backgroundColor: colors.surface,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  imageFallbackFrame: {
    width: 38,
    height: 32,
    borderWidth: 2,
    borderColor: colors.textSubtle,
    borderRadius: 5,
  },
  imageFallbackText: {
    color: colors.textMuted,
    fontSize: 12,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  summaryCopy: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontSize: 25,
    fontWeight: '800',
    lineHeight: 30,
    letterSpacing: -0.45,
  },
  category: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: 3,
  },
  matchBlock: {
    alignItems: 'flex-end',
    paddingTop: 2,
  },
  matchScore: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
  },
  matchLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '500',
  },
  groupHeading: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '600',
    marginHorizontal: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  salaryGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  salaryStage: {
    flex: 1,
    minHeight: 68,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.section,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xs,
  },
  salaryStageActive: {
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  salaryStageLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  salaryStageAmount: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 2,
  },
  section: {
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.section,
    backgroundColor: colors.surface,
  },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  bodyText: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  infoRow: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.surfaceStrong,
  },
  infoRowLast: {
    borderBottomWidth: 0,
  },
  infoLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  infoValue: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    textAlign: 'right',
  },
  longTerm: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: spacing.md,
  },
  actions: {
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.md,
  },
});
