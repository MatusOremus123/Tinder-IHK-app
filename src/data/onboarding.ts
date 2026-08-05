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
];
