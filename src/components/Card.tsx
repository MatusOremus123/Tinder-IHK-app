import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import type {Apprenticeship} from '../types';
import {colors, radius, spacing} from '../theme';

type Props = {
  item: Apprenticeship;
};

/**
 * Presentational card for a single apprenticeship.
 * Pure/stateless so it can be reused for the animated top card and the
 * static card stacked beneath it.
 */
function Card({item}: Props) {
  return (
    <View style={styles.card}>
      {/* Placeholder for the listing photo (image intentionally omitted). */}
      <View style={styles.photo} />

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.company}>{item.company}</Text>
        <Text style={styles.meta}>
          {item.location} · {item.durationYears} Jahre
        </Text>

        <Text style={styles.blurb}>{item.blurb}</Text>

        <View style={styles.tags}>
          {item.tags.map(tag => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: spacing.lg,
    justifyContent: 'flex-start',
    // Soft blue-tinted elevation for the light theme
    shadowColor: colors.shadow,
    shadowOffset: {width: 0, height: 12},
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 8,
  },
  photo: {
    // Grows to fill the card so the picture area is the dominant element.
    flex: 1,
    minHeight: 220,
    borderRadius: radius.card - 6,
    backgroundColor: colors.avatarBg,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginBottom: spacing.lg,
  },
  body: {
    // Sized to its content so the photo above takes the remaining space.
    flexShrink: 0,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
  },
  company: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: spacing.sm,
  },
  blurb: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    marginTop: spacing.md,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  tag: {
    backgroundColor: colors.tagBg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  tagText: {
    color: colors.tagText,
    fontSize: 13,
    fontWeight: '600',
  },
});

export default React.memo(Card);
