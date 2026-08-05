import {fireEvent, render} from '@testing-library/react-native';
import ProfileScreen from '../src/components/ProfileScreen';
import {PROFILE} from '../src/data/profile';

test('renders hardcoded identity and live app counts', async () => {
  const onOpenMenu = jest.fn();
  const screen = await render(
    <ProfileScreen
      profile={PROFILE}
      savedCount={3}
      answeredCount={6}
      totalQuestions={8}
      onOpenMenu={onOpenMenu}
    />,
  );

  expect(screen.getByText('Alex Morgan')).toBeTruthy();
  expect(screen.getByText('Berlin · Student')).toBeTruthy();
  expect(
    screen.getByText('Find a practical apprenticeship with room to grow.'),
  ).toBeTruthy();
  expect(screen.getByText('3')).toBeTruthy();
  expect(screen.getByText('6 of 8')).toBeTruthy();
  expect(screen.getByText('Lower secondary certificate')).toBeTruthy();
  expect(screen.getByText('German B2')).toBeTruthy();
  expect(screen.getByText('Practical problem solving')).toBeTruthy();
  expect(screen.getByLabelText("Alex Morgan's profile")).toBeTruthy();

  await fireEvent.press(screen.getByRole('button', {name: 'Open menu'}));
  expect(onOpenMenu).toHaveBeenCalledTimes(1);
});
