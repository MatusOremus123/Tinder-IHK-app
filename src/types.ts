export type Apprenticeship = {
  id: string;
  /** Job / apprenticeship title, e.g. "Fachinformatiker/-in". */
  title: string;
  /** Training company offering the position. */
  company: string;
  /** City / region. */
  location: string;
  /** Duration of the Ausbildung in years. */
  durationYears: number;
  /** Short pitch shown on the card. */
  blurb: string;
  /** Key skills / tags. */
  tags: string[];
  /** Placeholder photo URL shown at the top of the card. */
  image: string;
};

export type SwipeDirection = 'left' | 'right';
