import {ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {ProfileData} from '../types';
import {colors, radius, spacing} from '../theme';
import AppHeader from './AppHeader';
import TagList from './ui/TagList';

type Props = {
  profile: ProfileData;
  savedCount: number;
  answeredCount: number;
  totalQuestions: number;
  onOpenMenu: () => void;
};

export default function ProfileScreen({
  profile,
  savedCount,
  answeredCount,
  totalQuestions,
  onOpenMenu,
}: Props) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader title="Profile" onOpenMenu={onOpenMenu} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <View style={styles.identity}>
          <View
            accessible
            accessibilityLabel={`${profile.name}'s profile`}
            style={styles.avatar}>
            <Text style={styles.avatarText}>{profile.initials}</Text>
          </View>
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.meta}>
            {profile.location} · {profile.status}
          </Text>
        </View>

        <View style={styles.overview}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{savedCount}</Text>
            <Text style={styles.statLabel}>Saved Jobs</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>
              {answeredCount} of {totalQuestions}
            </Text>
            <Text style={styles.statLabel}>Questions Answered</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My goal</Text>
          <Text style={styles.body}>{profile.goal}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Background</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Education</Text>
            <Text style={styles.infoValue}>{profile.education}</Text>
          </View>
          <View style={[styles.infoRow, styles.infoRowLast]}>
            <Text style={styles.infoLabel}>Language</Text>
            <Text style={styles.infoValue}>{profile.language}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What I like</Text>
          <TagList items={profile.preferences} />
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
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  identity: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  avatarText: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: '800',
  },
  name: {
    color: colors.text,
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginTop: spacing.md,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: spacing.xs,
  },
  overview: {
    minHeight: 92,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.section,
    backgroundColor: colors.surface,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    color: colors.text,
    fontSize: 21,
    fontWeight: '800',
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '500',
    marginTop: spacing.xs,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    height: 48,
    backgroundColor: colors.surfaceStrong,
  },
  section: {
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
  body: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  infoRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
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
});
