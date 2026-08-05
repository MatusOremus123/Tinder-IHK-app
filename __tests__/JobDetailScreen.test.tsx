import {fireEvent, render} from '@testing-library/react-native';
import JobDetailScreen from '../src/components/JobDetailScreen';
import {APPRENTICESHIPS} from '../src/data/apprenticeships';

jest.mock('expo-image', () => ({Image: 'Image'}));

test('renders all approved detail sections and saves the job', async () => {
  const onToggleSaved = jest.fn();
  const job = APPRENTICESHIPS[0];
  const screen = await render(
    <JobDetailScreen
      job={job}
      isSaved={false}
      onToggleSaved={onToggleSaved}
      onBack={jest.fn()}
      onOpenMenu={jest.fn()}
    />,
  );

  expect(screen.getByText('Salary progression')).toBeTruthy();
  expect(screen.getByText('About')).toBeTruthy();
  expect(screen.getByText('Training')).toBeTruthy();
  expect(screen.getByText('Day to day')).toBeTruthy();
  expect(screen.getByText('Traits')).toBeTruthy();
  expect(screen.getByText('Career paths')).toBeTruthy();
  expect(screen.getByText('Qualifications')).toBeTruthy();

  await fireEvent.press(
    screen.getByRole('button', {
      name: 'Add Construction Worker to saved jobs',
    }),
  );
  expect(onToggleSaved).toHaveBeenCalledWith(job);
});

test('offers removal and working back navigation for a saved job', async () => {
  const onToggleSaved = jest.fn();
  const onBack = jest.fn();
  const job = APPRENTICESHIPS[0];
  const screen = await render(
    <JobDetailScreen
      job={job}
      isSaved
      onToggleSaved={onToggleSaved}
      onBack={onBack}
      onOpenMenu={jest.fn()}
    />,
  );

  await fireEvent.press(
    screen.getByRole('button', {
      name: 'Remove Construction Worker from saved jobs',
    }),
  );
  await fireEvent.press(screen.getByRole('button', {name: 'Go back'}));

  expect(onToggleSaved).toHaveBeenCalledWith(job);
  expect(onBack).toHaveBeenCalledTimes(1);
});
