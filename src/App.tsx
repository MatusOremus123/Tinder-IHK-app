import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Alert, Platform, Pressable, StyleSheet, Text, View} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import AppMenu from './components/AppMenu';
import DiscoverScreen from './components/DiscoverScreen';
import JobDetailScreen from './components/JobDetailScreen';
import OnboardingScreen from './components/OnboardingScreen';
import ProfileScreen from './components/ProfileScreen';
import SavedJobsScreen from './components/SavedJobsScreen';
import {APPRENTICESHIPS} from './data/apprenticeships';
import {ONBOARDING_QUESTIONS} from './data/onboarding';
import {PROFILE} from './data/profile';
import {loadSavedJobIds, saveSavedJobIds} from './storage/savedJobsStorage';
import {colors, radius, spacing} from './theme';
import type {
  Apprenticeship,
  OnboardingAnswers,
  SwipeDirection,
} from './types';

type AppScreen =
  | {name: 'onboarding'}
  | {name: 'discover'}
  | {name: 'saved'}
  | {name: 'profile'}
  | {
      name: 'details';
      jobId: string;
      returnTo: 'discover' | 'saved';
    };

const VALID_JOB_IDS = new Set(APPRENTICESHIPS.map(job => job.id));

function sanitizeKnownIds(ids: string[]) {
  return [...new Set(ids.filter(id => VALID_JOB_IDS.has(id)))];
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>({name: 'onboarding'});
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<OnboardingAnswers>({});
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [menuVisible, setMenuVisible] = useState(false);
  const [storageError, setStorageError] = useState<string>();
  const savedIdsRef = useRef<string[]>([]);

  useEffect(() => {
    let active = true;

    loadSavedJobIds()
      .then(ids => {
        if (!active) {
          return;
        }
        const knownIds = sanitizeKnownIds(ids);
        savedIdsRef.current = knownIds;
        setSavedIds(knownIds);
      })
      .catch(() => {
        if (active) {
          setStorageError("Saved jobs couldn't be loaded on this launch.");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const updateSavedIds = useCallback((nextIds: string[]) => {
    const next = sanitizeKnownIds(nextIds);
    const previous = savedIdsRef.current;

    if (
      next.length === previous.length &&
      next.every((id, index) => id === previous[index])
    ) {
      return;
    }

    savedIdsRef.current = next;
    setSavedIds(next);
    setStorageError(undefined);

    void saveSavedJobIds(next).catch(() => {
      if (savedIdsRef.current === next) {
        savedIdsRef.current = previous;
        setSavedIds(previous);
        setStorageError("That change couldn't be saved. Please try again.");
      }
    });
  }, []);

  const saveJob = useCallback(
    (job: Apprenticeship) => {
      if (!savedIdsRef.current.includes(job.id)) {
        updateSavedIds([...savedIdsRef.current, job.id]);
      }
    },
    [updateSavedIds],
  );

  const removeJob = useCallback(
    (job: Apprenticeship) => {
      updateSavedIds(savedIdsRef.current.filter(id => id !== job.id));
    },
    [updateSavedIds],
  );

  const toggleSaved = useCallback(
    (job: Apprenticeship) => {
      if (savedIdsRef.current.includes(job.id)) {
        removeJob(job);
      } else {
        saveJob(job);
      }
    },
    [removeJob, saveJob],
  );

  const handleSwipe = useCallback(
    (job: Apprenticeship, direction: SwipeDirection) => {
      if (direction === 'right') {
        saveJob(job);
      }
    },
    [saveJob],
  );

  const advanceQuestionnaire = useCallback(() => {
    if (questionIndex >= ONBOARDING_QUESTIONS.length - 1) {
      setScreen({name: 'discover'});
      return;
    }
    setQuestionIndex(index => index + 1);
  }, [questionIndex]);

  const retakeQuestionnaire = useCallback(() => {
    setQuestionIndex(0);
    setAnswers({});
    setScreen({name: 'onboarding'});
    setMenuVisible(false);
  }, []);

  const requestClearSaved = useCallback(() => {
    setMenuVisible(false);
    Alert.alert(
      'Clear saved jobs?',
      'This removes every job from your portfolio.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => updateSavedIds([]),
        },
      ],
    );
  }, [updateSavedIds]);

  const savedJobs = useMemo(() => {
    const savedSet = new Set(savedIds);
    return APPRENTICESHIPS.filter(job => savedSet.has(job.id));
  }, [savedIds]);

  const answeredCount = useMemo(
    () => Object.values(answers).filter(Boolean).length,
    [answers],
  );

  const selectedJob =
    screen.name === 'details'
      ? APPRENTICESHIPS.find(job => job.id === screen.jobId)
      : undefined;

  let activeScreen: React.ReactNode;

  if (screen.name === 'onboarding') {
    const question = ONBOARDING_QUESTIONS[questionIndex];
    activeScreen = (
      <OnboardingScreen
        question={question}
        step={questionIndex}
        totalSteps={ONBOARDING_QUESTIONS.length}
        selectedAnswer={answers[question.id]}
        onSelectAnswer={answerId =>
          setAnswers(current => ({...current, [question.id]: answerId}))
        }
        onContinue={advanceQuestionnaire}
        onSkip={advanceQuestionnaire}
      />
    );
  } else if (screen.name === 'saved') {
    activeScreen = (
      <SavedJobsScreen
        jobs={savedJobs}
        onOpenJob={job =>
          setScreen({name: 'details', jobId: job.id, returnTo: 'saved'})
        }
        onRemoveJob={removeJob}
        onDiscover={() => setScreen({name: 'discover'})}
        onOpenMenu={() => setMenuVisible(true)}
      />
    );
  } else if (screen.name === 'profile') {
    activeScreen = (
      <ProfileScreen
        profile={PROFILE}
        savedCount={savedIds.length}
        answeredCount={answeredCount}
        totalQuestions={ONBOARDING_QUESTIONS.length}
        onOpenMenu={() => setMenuVisible(true)}
      />
    );
  } else if (screen.name === 'details' && selectedJob) {
    activeScreen = (
      <JobDetailScreen
        job={selectedJob}
        isSaved={savedIds.includes(selectedJob.id)}
        onToggleSaved={toggleSaved}
        onBack={() =>
          setScreen(
            screen.returnTo === 'saved'
              ? {name: 'saved'}
              : {name: 'discover'},
          )
        }
        onOpenMenu={() => setMenuVisible(true)}
      />
    );
  } else {
    activeScreen = (
      <DiscoverScreen
        jobs={APPRENTICESHIPS}
        savedIds={savedIds}
        onSwipe={handleSwipe}
        onOpenJob={job =>
          setScreen({name: 'details', jobId: job.id, returnTo: 'discover'})
        }
        onOpenMenu={() => setMenuVisible(true)}
      />
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={styles.app}>{activeScreen}</View>

      {storageError ? (
        <View style={styles.errorBanner}>
          <Text accessibilityRole="alert" style={styles.errorText}>
            {storageError}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss storage message"
            onPress={() => setStorageError(undefined)}
            style={({pressed}) => [
              styles.errorDismiss,
              pressed && styles.errorDismissPressed,
            ]}>
            <Text style={styles.errorDismissText}>Dismiss</Text>
          </Pressable>
        </View>
      ) : null}

      <AppMenu
        visible={menuVisible}
        savedCount={savedIds.length}
        onClose={() => setMenuVisible(false)}
        onDiscover={() => {
          setScreen({name: 'discover'});
          setMenuVisible(false);
        }}
        onSavedJobs={() => {
          setScreen({name: 'saved'});
          setMenuVisible(false);
        }}
        onProfile={() => {
          setScreen({name: 'profile'});
          setMenuVisible(false);
        }}
        onRetake={retakeQuestionnaire}
        onClearSaved={requestClearSaved}
      />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: colors.background,
  },
  errorBanner: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 54,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.section,
    backgroundColor: colors.text,
    ...Platform.select({
      web: {
        boxShadow: '0 5px 12px rgba(17, 24, 39, 0.18)',
      },
      default: {
        shadowColor: colors.shadow,
        shadowOffset: {width: 0, height: 5},
        shadowOpacity: 0.18,
        shadowRadius: 12,
        elevation: 8,
      },
    }),
  },
  errorText: {
    flex: 1,
    color: colors.onPrimary,
    fontSize: 13,
    lineHeight: 18,
  },
  errorDismiss: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  errorDismissPressed: {
    opacity: 0.6,
  },
  errorDismissText: {
    color: colors.onPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
});
