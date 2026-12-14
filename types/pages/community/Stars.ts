export interface StarLink {
  label: string;
  href: string;
}

export interface StarRecognition {
  labels?: string[];
}

export interface Star {
  id: string;
  name: string;
  years: number[];
  github?: string;
  githubId?: number | null;
  linkedin?: string;
  location?: string;
  role?: string;
  bio?: string;

  /** Replaces "Thank you {name} for being an AsyncAPI Star {year}." when set. */
  thankYou?: string;

  /** Replaces the class description on this person's profile when set. */
  intro?: string;
  links?: StarLink[];
  recognition?: StarRecognition;
}

export interface StarYear {
  title: string;
  description: string;
}

export interface StarsConfig {
  years: Record<string, StarYear>;
  stars: Star[];
}
