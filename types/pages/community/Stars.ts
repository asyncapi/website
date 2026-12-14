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
