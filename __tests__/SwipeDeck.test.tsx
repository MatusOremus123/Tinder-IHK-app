import {act, fireEvent, render} from '@testing-library/react-native';
import SwipeDeck from '../src/components/SwipeDeck';
import {APPRENTICESHIPS} from '../src/data/apprenticeships';

jest.mock('expo-image', () => ({Image: 'Image'}));

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

test('opens the active apprenticeship details without advancing the deck', async () => {
  const onOpenJob = jest.fn();
  const onSwipe = jest.fn();
  const screen = await render(
    <SwipeDeck
      data={APPRENTICESHIPS.slice(0, 2)}
      savedIds={[]}
      onSwipe={onSwipe}
      onOpenJob={onOpenJob}
    />,
  );

  await fireEvent.press(
    screen.getByRole('button', {
      name: 'View Construction Worker details',
    }),
  );

  expect(onOpenJob).toHaveBeenCalledWith(APPRENTICESHIPS[0]);
  expect(onSwipe).not.toHaveBeenCalled();
});

test('saves the active apprenticeship through the visible action', async () => {
  const onSwipe = jest.fn();
  const screen = await render(
    <SwipeDeck
      data={APPRENTICESHIPS.slice(0, 2)}
      savedIds={[]}
      onSwipe={onSwipe}
      onOpenJob={jest.fn()}
    />,
  );

  await fireEvent.press(
    screen.getByRole('button', {name: 'Save Construction Worker'}),
  );
  await act(async () => {
    jest.runAllTimers();
  });

  expect(onSwipe).toHaveBeenCalledWith(APPRENTICESHIPS[0], 'right');
});

test('rejects the active apprenticeship and shows saved state accessibly', async () => {
  const onSwipe = jest.fn();
  const screen = await render(
    <SwipeDeck
      data={APPRENTICESHIPS.slice(0, 2)}
      savedIds={['construction']}
      onSwipe={onSwipe}
      onOpenJob={jest.fn()}
    />,
  );

  expect(screen.getByText('Saved')).toBeTruthy();
  await fireEvent.press(
    screen.getByRole('button', {name: 'Reject Construction Worker'}),
  );
  await act(async () => {
    jest.runAllTimers();
  });

  expect(onSwipe).toHaveBeenCalledWith(APPRENTICESHIPS[0], 'left');
});
