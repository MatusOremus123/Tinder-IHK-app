import type {OnboardingQuestion} from '../types';

export const ONBOARDING_QUESTIONS: OnboardingQuestion[] = [
  {
    id: 'dirty-work',
    answeredCount: '24k+ answered',
    prompt: 'How do you feel about getting dirty while you work?',
    options: [
      {id: 'bring-it', label: 'Bring it!'},
      {id: 'dont-mind', label: "I don't mind."},
      {id: 'no-thanks', label: 'No thanks…'},
    ],
  },
  {
    id: 'team-size',
    answeredCount: '75k+ answered',
    prompt: "What's your ideal team size?",
    options: [
      {id: 'one-on-one', label: 'One on one.'},
      {id: 'small-groups', label: 'Small groups preferably.'},
      {id: 'more-merrier', label: 'The more the merrier!'},
      {id: 'independent', label: "I'd rather work independently."},
    ],
  },
  {
    id: 'pressure',
    answeredCount: '67k+ answered',
    prompt: 'Quick! Do you work well under pressure?',
    options: [
      {id: 'yes', label: 'Yes!'},
      {id: 'no', label: 'Absolutely not.'},
    ],
  },
  {
    id: 'work-setting',
    answeredCount: '51k+ answered',
    prompt: 'Where would you most like to spend your workday?',
    options: [
      {id: 'outdoors', label: 'Mostly outdoors.'},
      {id: 'workshop-site', label: 'In a workshop or on a job site.'},
      {id: 'office-studio', label: 'In an office or studio.'},
      {id: 'setting-mix', label: 'A mix of different places.'},
    ],
  },
  {
    id: 'satisfying-work',
    answeredCount: '63k+ answered',
    prompt: 'What kind of work sounds most satisfying?',
    options: [
      {id: 'build-fix', label: 'Building or fixing something.'},
      {id: 'create', label: 'Creating something original.'},
      {id: 'technical-problems', label: 'Solving technical problems.'},
      {id: 'organize-help', label: 'Organizing and helping people.'},
    ],
  },
  {
    id: 'screen-time',
    answeredCount: '42k+ answered',
    prompt: 'How much of your day would you like to spend on a computer?',
    options: [
      {id: 'screen-most-day', label: 'Most of the day.'},
      {id: 'screen-useful-tool', label: 'Only when it is a useful tool.'},
      {id: 'screen-minimal', label: 'As little as possible.'},
    ],
  },
  {
    id: 'work-rhythm',
    answeredCount: '58k+ answered',
    prompt: 'What kind of work rhythm suits you best?',
    options: [
      {id: 'clear-routine', label: 'A clear and predictable routine.'},
      {id: 'balanced-rhythm', label: 'A balance of routine and variety.'},
      {id: 'new-challenges', label: 'New challenges all the time.'},
    ],
  },
  {
    id: 'work-impact',
    answeredCount: '47k+ answered',
    prompt: 'What would you most like your work to achieve?',
    options: [
      {id: 'help-customers', label: 'Help customers directly.'},
      {id: 'support-team', label: 'Support a team.'},
      {id: 'improve-community', label: 'Improve the community.'},
      {id: 'make-useful-things', label: 'Make useful things.'},
    ],
  },
];
