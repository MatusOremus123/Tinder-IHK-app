import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {OnboardingQuestion} from '../types';
import {colors, radius, spacing} from '../theme';
import {PrimaryButton, SecondaryButton} from './ui/Buttons';

type Props = {
  question: OnboardingQuestion;
  step: number;
  totalSteps: number;
  selectedAnswer?: string;
  onSelectAnswer: (answerId: string) => void;
  onContinue: () => void;
  onSkip: () => void;
};

export default function OnboardingScreen({
  question,
  step,
  totalSteps,
  selectedAnswer,
  onSelectAnswer,
  onContinue,
  onSkip,
}: Props) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>
            {step + 1} of {totalSteps}
          </Text>
          <View style={styles.progressSegments}>
            {Array.from({length: totalSteps}, (_, index) => (
              <View
                key={index}
                style={[
                  styles.progressSegment,
                  index <= step && styles.progressSegmentActive,
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.questionArea}>
          <Text style={styles.answeredCount}>{question.answeredCount}</Text>
          <Text style={styles.prompt}>{question.prompt}</Text>

          <Text style={styles.answerLabel}>Your answer</Text>
          <View style={styles.choices}>
            {question.options.map(option => {
              const isSelected = selectedAnswer === option.id;
              return (
                <Pressable
                  key={option.id}
                  accessibilityRole="radio"
                  accessibilityLabel={option.label}
                  accessibilityState={{checked: isSelected}}
                  onPress={() => onSelectAnswer(option.id)}
                  style={({pressed}) => [
                    styles.choice,
                    isSelected && styles.choiceSelected,
                    pressed && styles.choicePressed,
                  ]}>
                  <Text style={styles.choiceText}>{option.label}</Text>
                  <View
                    style={[
                      styles.radio,
                      isSelected && styles.radioSelected,
                    ]}>
                    {isSelected ? <View style={styles.radioDot} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            label="Continue"
            onPress={onContinue}
            disabled={!selectedAnswer}
          />
          <SecondaryButton
            label="Skip"
            accessibilityLabel="Skip question"
            onPress={onSkip}
          />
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
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  progressLabel: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
  progressSegments: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceStrong,
  },
  progressSegmentActive: {
    backgroundColor: colors.primary,
  },
  questionArea: {
    flex: 1,
    paddingTop: 58,
  },
  answeredCount: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '500',
  },
  prompt: {
    color: colors.text,
    fontSize: 29,
    fontWeight: '700',
    lineHeight: 36,
    letterSpacing: -0.5,
    marginTop: spacing.md,
    maxWidth: 330,
  },
  answerLabel: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 48,
    marginBottom: spacing.sm,
  },
  choices: {
    borderRadius: radius.section,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    overflow: 'hidden',
  },
  choice: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.cardBorder,
  },
  choiceSelected: {
    backgroundColor: colors.primarySoft,
  },
  choicePressed: {
    opacity: 0.72,
  },
  choiceText: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    lineHeight: 22,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: colors.primary,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
});
