import {fireEvent, render} from '@testing-library/react-native';
import OnboardingScreen from '../src/components/OnboardingScreen';
import {ONBOARDING_QUESTIONS} from '../src/data/onboarding';

test('shows progress and disables Continue until an answer is selected', async () => {
  const onSelectAnswer = jest.fn();
  const screen = await render(
    <OnboardingScreen
      question={ONBOARDING_QUESTIONS[0]}
      step={0}
      totalSteps={3}
      selectedAnswer={undefined}
      onSelectAnswer={onSelectAnswer}
      onContinue={jest.fn()}
      onSkip={jest.fn()}
    />,
  );

  expect(screen.getByText('1 of 3')).toBeTruthy();
  expect(screen.getByRole('button', {name: 'Continue'}).props.accessibilityState).toEqual(
    expect.objectContaining({disabled: true}),
  );

  await fireEvent.press(screen.getByRole('radio', {name: 'Bring it!'}));
  expect(onSelectAnswer).toHaveBeenCalledWith('bring-it');
});

test('exposes selected radio state and emits continue and skip actions', async () => {
  const onContinue = jest.fn();
  const onSkip = jest.fn();
  const screen = await render(
    <OnboardingScreen
      question={ONBOARDING_QUESTIONS[0]}
      step={0}
      totalSteps={3}
      selectedAnswer="bring-it"
      onSelectAnswer={jest.fn()}
      onContinue={onContinue}
      onSkip={onSkip}
    />,
  );

  expect(
    screen.getByRole('radio', {name: 'Bring it!'}).props.accessibilityState,
  ).toEqual(expect.objectContaining({checked: true}));

  await fireEvent.press(screen.getByRole('button', {name: 'Continue'}));
  await fireEvent.press(screen.getByRole('button', {name: 'Skip question'}));
  expect(onContinue).toHaveBeenCalledTimes(1);
  expect(onSkip).toHaveBeenCalledTimes(1);
});
