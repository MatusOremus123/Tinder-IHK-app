import {StyleSheet, Text, View} from 'react-native';
import {colors, radius, spacing} from '../../theme';

type Props = {
  items: string[];
  limit?: number;
};

export default function TagList({items, limit}: Props) {
  const visibleItems = limit ? items.slice(0, limit) : items;

  return (
    <View style={styles.list}>
      {visibleItems.map(item => (
        <View key={item} style={styles.tag}>
          <Text style={styles.label}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tag: {
    minHeight: 28,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.textSubtle,
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: spacing.xs,
    backgroundColor: colors.background,
  },
  label: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
});
