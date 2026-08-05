import {fireEvent, render} from '@testing-library/react-native';
import {Share} from 'react-native';
import SavedJobsScreen, {
  buildPortfolioSummary,
  sortSavedJobs,
} from '../src/components/SavedJobsScreen';
import {APPRENTICESHIPS} from '../src/data/apprenticeships';

jest.mock('expo-image', () => ({Image: 'Image'}));

afterEach(() => {
  jest.restoreAllMocks();
});

test('sorts saved jobs by match, salary, and deadline', () => {
  const jobs = APPRENTICESHIPS.slice(0, 3);

  expect(sortSavedJobs(jobs, 'match')[0].id).toBe('construction');
  expect(sortSavedJobs(jobs, 'salary')[0].id).toBe('media-design');
  expect(sortSavedJobs(jobs, 'deadline')[0].id).toBe('construction');
  expect(jobs.map(job => job.id)).toEqual([
    'construction',
    'media-design',
    'hotel-specialist',
  ]);
});

test('builds and shares a real text portfolio', async () => {
  const jobs = APPRENTICESHIPS.slice(0, 2);
  const share = jest
    .spyOn(Share, 'share')
    .mockResolvedValue({action: Share.sharedAction});
  const screen = await render(
    <SavedJobsScreen
      jobs={jobs}
      onOpenJob={jest.fn()}
      onRemoveJob={jest.fn()}
      onDiscover={jest.fn()}
      onOpenMenu={jest.fn()}
    />,
  );

  expect(buildPortfolioSummary(jobs)).toContain(
    'Construction Worker · €47k–€53k · 78% match',
  );
  await fireEvent.press(
    screen.getByRole('button', {name: 'Share portfolio'}),
  );

  expect(share).toHaveBeenCalledWith({
    title: 'My apprenticeship portfolio',
    message: expect.stringContaining('Construction Worker'),
  });
});

test('opens and removes a saved job from its compact row', async () => {
  const onOpenJob = jest.fn();
  const onRemoveJob = jest.fn();
  const job = APPRENTICESHIPS[0];
  const screen = await render(
    <SavedJobsScreen
      jobs={[job]}
      onOpenJob={onOpenJob}
      onRemoveJob={onRemoveJob}
      onDiscover={jest.fn()}
      onOpenMenu={jest.fn()}
    />,
  );

  await fireEvent.press(
    screen.getByRole('button', {name: 'Open Construction Worker details'}),
  );
  await fireEvent.press(
    screen.getByRole('button', {name: 'Remove Construction Worker'}),
  );

  expect(onOpenJob).toHaveBeenCalledWith(job);
  expect(onRemoveJob).toHaveBeenCalledWith(job);
});

test('renders an actionable empty state', async () => {
  const onDiscover = jest.fn();
  const screen = await render(
    <SavedJobsScreen
      jobs={[]}
      onOpenJob={jest.fn()}
      onRemoveJob={jest.fn()}
      onDiscover={onDiscover}
      onOpenMenu={jest.fn()}
    />,
  );

  await fireEvent.press(
    screen.getByRole('button', {name: 'Discover jobs'}),
  );
  expect(onDiscover).toHaveBeenCalledTimes(1);
});
