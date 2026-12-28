import type { Star, StarsConfig } from '@/types/pages/community/Stars';

const GITHUB_AVATAR_BASE = 'https://github.com';
const GITHUB_ID_AVATAR_BASE = 'https://avatars.githubusercontent.com/u';
const LINKEDIN_PROFILE_BASE = 'https://www.linkedin.com/in';

/**
 * @description Returns trimmed text, or an empty string when the value is missing or blank.
 */
export function text(value?: string | null): string {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * @description Initials for a display name. One name uses its first letter.
 * Two or more names use the first letter of the first and last name.
 */
export function getInitials(name: string): string {
  const parts = text(name).split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return '';
  }

  const first = parts[0].charAt(0);

  if (parts.length === 1) {
    return first.toUpperCase();
  }

  return `${first}${parts.at(-1)?.charAt(0) ?? ''}`.toUpperCase();
}

/**
 * @description Avatar URL. GitHub login wins, then a numeric GitHub id. Empty values return null.
 */
export function getAvatarUrl(star: Pick<Star, 'github' | 'githubId'>): string | null {
  const github = text(star.github);

  if (github) {
    return `${GITHUB_AVATAR_BASE}/${github}.png`;
  }

  if (typeof star.githubId === 'number' && Number.isFinite(star.githubId) && star.githubId > 0) {
    return `${GITHUB_ID_AVATAR_BASE}/${star.githubId}?v=4`;
  }

  return null;
}

/**
 * @description Public GitHub profile URL, or null when no login is set.
 */
export function getGithubUrl(github?: string | null): string | null {
  const login = text(github);

  return login ? `${GITHUB_AVATAR_BASE}/${login}` : null;
}

/**
 * @description LinkedIn profile URL from a slug or a full URL. Blank values return null.
 */
export function getLinkedInUrl(linkedin?: string | null): string | null {
  const value = text(linkedin);

  if (!value) {
    return null;
  }

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  return `${LINKEDIN_PROFILE_BASE}/${value}`;
}

/**
 * @description One sentence for a short list of recognition labels. Empty lists return null.
 */
export function formatRecognitionLine(labels: string[]): string | null {
  const items = labels.map((label) => text(label)).filter(Boolean);

  if (items.length === 0) {
    return null;
  }

  if (items.length === 1) {
    return `Recognized for ${items[0]}`;
  }

  if (items.length === 2) {
    return `Recognized for ${items[0]} and ${items[1]}`;
  }

  const last = items.at(-1) ?? '';

  return `Recognized for ${items.slice(0, -1).join(', ')}, and ${last}`;
}

/**
 * @description Name used in the default thank-you line.
 * A one-letter token is skipped, so "V Thulisile Sibanda" starts at Thulisile.
 */
export function getGivenName(name: string): string {
  const parts = text(name).split(/\s+/).filter(Boolean);
  const given = parts[0]?.length === 1 ? parts[1] : parts[0];

  return given || text(name);
}

/**
 * @description Thank-you line. A non-blank thankYou replaces the default sentence.
 */
export function getStarThankYou(star: Pick<Star, 'name' | 'thankYou'>, year: number): string {
  const custom = text(star.thankYou);

  if (custom) {
    return custom;
  }

  return `Thank you ${getGivenName(star.name)} for being an AsyncAPI Star ${year}.`;
}

/**
 * @description Line under the thank-you. A non-blank intro replaces the class description.
 */
export function getStarIntro(star: Pick<Star, 'intro'>, classDescription?: string | null): string {
  return text(star.intro) || text(classDescription);
}

/**
 * @description Recognition labels with blank entries removed.
 */
export function getRecognitionLabels(star: Pick<Star, 'recognition'>): string[] {
  const labels = star.recognition?.labels;

  if (!Array.isArray(labels)) {
    return [];
  }

  return labels.map((label) => text(label)).filter(Boolean);
}

/**
 * @description Years defined in config, newest first.
 */
export function listYears(config: StarsConfig): number[] {
  return Object.keys(config.years)
    .map(Number)
    .filter((year) => Number.isInteger(year))
    .sort((left, right) => right - left);
}

/**
 * @description Stars for one class year, or every star when year is null, sorted A to Z by name.
 */
export function starsForYear(stars: Star[], year: number | null): Star[] {
  const selected = year === null ? stars : stars.filter((star) => star.years.includes(year));

  return [...selected].sort((left, right) => left.name.localeCompare(right.name, 'en', { sensitivity: 'base' }));
}

/**
 * @description Finds a star by stable id.
 */
export function findStar(config: StarsConfig, id: string): Star | undefined {
  return config.stars.find((star) => star.id === id);
}

/**
 * @description Case-insensitive match on name, GitHub login, location, and role.
 */
export function searchStars(stars: Star[], query: string): Star[] {
  const needle = text(query).toLowerCase();

  if (!needle) {
    return stars;
  }

  return stars.filter((star) => {
    const fields = [star.name, star.github, star.location, star.role];

    return fields.some((field) => text(field).toLowerCase().includes(needle));
  });
}

/**
 * @description Count label, for example "1 star" or "30 stars".
 */
export function formatStarCount(count: number): string {
  return `${count} ${count === 1 ? 'star' : 'stars'}`;
}

/**
 * @description Path for every star, across years.
 */
export function starsHomePath(): string {
  return '/community/stars';
}

/**
 * @description Path for one class year.
 */
export function starsYearPath(year: number): string {
  return `/community/stars/${year}`;
}

/**
 * @description Path for a person's shareable star card.
 */
export function starCardPath(year: number, id: string): string {
  return `/community/stars/${year}/cards/${id}`;
}

/**
 * @description Path for a person's profile.
 */
export function starProfilePath(year: number, id: string): string {
  return `/community/stars/${year}/${id}`;
}

/**
 * @description Problems that would make a star route or card fail. An empty list means the config is usable.
 */
export function getStarsConfigIssues(config: StarsConfig): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  const yearKeys = new Set(Object.keys(config.years));

  config.stars.forEach((star, index) => {
    const id = text(star.id);
    const label = id || `index ${index}`;

    if (!id) {
      issues.push(`Star at index ${index} is missing an id.`);
    } else if (ids.has(id)) {
      issues.push(`Duplicate id "${id}".`);
    } else {
      ids.add(id);
    }

    if (!text(star.name)) {
      issues.push(`Star "${label}" is missing a name.`);
    }

    if (!Array.isArray(star.years) || star.years.length === 0) {
      issues.push(`Star "${label}" is missing years.`);
    }

    star.years?.forEach((year) => {
      if (!yearKeys.has(String(year))) {
        issues.push(`Star "${label}" lists ${year}, which is not defined in years.`);
      }
    });
  });

  return issues;
}
