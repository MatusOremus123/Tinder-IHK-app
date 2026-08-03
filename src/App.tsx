import {StyleSheet, Text, View} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import SwipeDeck from './components/SwipeDeck';
import {APPRENTICESHIPS} from './data/apprenticeships';
import {colors, spacing} from './theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <StatusBar style="dark" />

        <View style={styles.header}>
          <Text style={styles.brand}>
            Tinder<Text style={styles.brandAccent}>IHK</Text>
          </Text>
        </View>

        <View style={styles.deckArea}>
          <SwipeDeck data={APPRENTICESHIPS} />
        </View>

        <Text style={styles.hint}>
          Links wischen zum Ablehnen · rechts zum Merken
        </Text>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  brand: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
  },
  brandAccent: {
    color: colors.primary,
  },
  deckArea: {
    flex: 1,
    margin: spacing.lg,
  },
  hint: {
    color: colors.textMuted,
    textAlign: 'center',
    fontSize: 13,
    paddingBottom: spacing.lg,
  },
});
