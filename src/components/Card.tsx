import React, {useState} from 'react';
import {Image} from 'expo-image';
import {Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import type {Apprenticeship} from '../types';
import {colors, radius, spacing} from '../theme';
import TagList from './ui/TagList';

type Props = {
  item: Apprenticeship;
  isSaved?: boolean;
  onPress?: () => void;
};

function PhotoFallback() {
  return (
    <View style={styles.photoFallback}>
      <View style={styles.fallbackFrame}>
        <View style={styles.fallbackSun} />
        <View style={styles.fallbackMountain} />
      </View>
      <Text style={styles.fallbackText}>Photo unavailable</Text>
    </View>
  );
}

function Card({item, isSaved = false, onPress}: Props) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.photo}>
        {imageFailed ? (
          <PhotoFallback />
        ) : (
          <Image
            source={item.image}
            style={styles.image}
            contentFit="cover"
            transition={180}
            accessibilityLabel={`${item.title} workplace`}
            onError={() => setImageFailed(true)}
          />
        )}
      </View>

      <Pressable
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={
          onPress ? `View ${item.title} details` : undefined
        }
        onPress={onPress}
        disabled={!onPress}
        style={({pressed}) => [
          styles.body,
          pressed && onPress && styles.bodyPressed,
        ]}>
        <View style={styles.headingRow}>
          <View style={styles.headingCopy}>
            <Text style={styles.title} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.salary}>{item.salaryRange}</Text>
          </View>
          <View style={styles.matchBlock}>
            <Text style={styles.matchScore}>{item.matchScore}%</Text>
            <Text style={styles.matchLabel}>match</Text>
          </View>
        </View>

        <View style={styles.tagRow}>
          <TagList items={item.traits} limit={3} />
        </View>

        <View style={styles.statusRow}>
          <View style={styles.dots} accessibilityElementsHidden>
            <View style={[styles.dot, styles.dotActive]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>
          {isSaved ? (
            <View style={styles.savedBadge}>
              <View style={styles.savedMark} />
              <Text style={styles.savedText}>Saved</Text>
            </View>
          ) : null}
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    ...Platform.select({
      web: {
        boxShadow: '0 8px 18px rgba(17, 24, 39, 0.08)',
      },
      default: {
        shadowColor: colors.shadow,
        shadowOffset: {width: 0, height: 8},
        shadowOpacity: 0.08,
        shadowRadius: 18,
        elevation: 4,
      },
    }),
  },
  photo: {
    flex: 1,
    minHeight: 230,
    backgroundColor: colors.surface,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  photoFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  fallbackFrame: {
    width: 36,
    height: 30,
    borderWidth: 2,
    borderColor: colors.textSubtle,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fallbackSun: {
    position: 'absolute',
    top: 5,
    right: 6,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.textSubtle,
  },
  fallbackMountain: {
    position: 'absolute',
    left: 4,
    bottom: -9,
    width: 24,
    height: 24,
    backgroundColor: colors.textSubtle,
    transform: [{rotate: '45deg'}],
  },
  fallbackText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '500',
  },
  body: {
    flexShrink: 0,
    minHeight: 194,
    padding: spacing.md,
  },
  bodyPressed: {
    backgroundColor: colors.surface,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  headingCopy: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontSize: 23,
    fontWeight: '800',
    lineHeight: 28,
    letterSpacing: -0.4,
  },
  salary: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '500',
    marginTop: 2,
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
  tagRow: {
    marginTop: spacing.md,
  },
  statusRow: {
    minHeight: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  dots: {
    flexDirection: 'row',
    gap: 7,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.surfaceStrong,
  },
  dotActive: {
    backgroundColor: colors.primary,
  },
  savedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  savedMark: {
    width: 8,
    height: 14,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.success,
    transform: [{rotate: '45deg'}],
  },
  savedText: {
    color: colors.success,
    fontSize: 12,
    fontWeight: '700',
  },
});

export default React.memo(Card);
