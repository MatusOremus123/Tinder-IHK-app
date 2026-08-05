export type SalaryStage = {
  label: string;
  amount: string;
};

export type Apprenticeship = {
  id: string;
  title: string;
  category: string;
  company: string;
  location: string;
  durationYears: number;
  image: string;
  matchScore: number;
  salaryRange: string;
  salaryMax: number;
  salaryProgression: SalaryStage[];
  /** Transitional summary consumed by the existing card until Task 4. */
  blurb: string;
  about: string;
  training: {
    duration: string;
    school: string;
    pay: string;
  };
  dayToDay: {
    setting: string;
    team: string;
    physical: string;
  };
  /** Transitional chips consumed by the existing card until Task 4. */
  tags: string[];
  traits: string[];
  careerPaths: string[];
  longTerm: string;
  qualifications: {
    language: string;
    schoolDegree: string;
  };
  nextStep: string;
  deadline: string;
};

export type QuestionId =
  | 'dirty-work'
  | 'team-size'
  | 'pressure'
  | 'work-setting'
  | 'satisfying-work'
  | 'screen-time'
  | 'work-rhythm'
  | 'work-impact';

export type AnswerOption = {
  id: string;
  label: string;
};

export type OnboardingQuestion = {
  id: QuestionId;
  answeredCount: string;
  prompt: string;
  options: AnswerOption[];
};

export type OnboardingAnswers = Partial<Record<QuestionId, string>>;
export type SwipeDirection = 'left' | 'right';

export type ProfileData = {
  initials: string;
  name: string;
  location: string;
  status: string;
  goal: string;
  education: string;
  language: string;
  preferences: string[];
};

export type ActionFeedback = {
  id: number;
  kind: 'saved' | 'removed';
  message: string;
};
