import starsConfigJson from '../../config/STARS.json';
import type { Star, StarsConfig } from '../../types/pages/community/Stars';
import {
  findStar,
  formatRecognitionLine,
  formatStarCount,
  getAvatarUrl,
  getInitials,
  getLinkedInUrl,
  getRecognitionLabels,
  getStarsConfigIssues,
  searchStars,
  starsForYear
} from '../../utils/stars';

const starsConfig = starsConfigJson as StarsConfig;

const person = (overrides: Partial<Star> = {}): Star => ({
  id: 'ada',
  name: 'Ada Lovelace',
  years: [2026],
  ...overrides
});

describe('stars config', () => {
  test('ids are unique, names are set, and every year is defined', () => {
    expect(getStarsConfigIssues(starsConfig)).toEqual([]);
  });

  test('includes the class year and omits an unknown year', () => {
    expect(starsForYear(starsConfig.stars, 2026)).toHaveLength(starsConfig.stars.length);
    expect(starsForYear(starsConfig.stars, 1999)).toHaveLength(0);
  });

  test('sorts the directory by name', () => {
    const stars = [person({ id: 'zoe', name: 'Zoe' }), person({ id: 'ada', name: 'ada' })];

    expect(starsForYear(stars, null).map((star) => star.id)).toEqual(['ada', 'zoe']);
  });
});

describe('star helpers', () => {
  test('builds initials from a full name, a single name, and an apostrophe', () => {
    expect(getInitials("Charles d'Avernas")).toBe('CD');
    expect(getInitials('Sameer')).toBe('S');
    expect(getInitials('Ash')).toBe('A');
  });

  test('searches by name without caring about case', () => {
    const stars = [person({ name: 'Ada Lovelace' }), person({ id: 'grace', name: 'Grace Hopper' })];

    expect(searchStars(stars, 'ada').map((star) => star.id)).toEqual(['ada']);
    expect(searchStars(stars, '  ')).toHaveLength(2);
  });

  test('prefers a GitHub login, then a GitHub id, then no avatar', () => {
    expect(getAvatarUrl(person({ github: 'ada', githubId: 7 }))).toBe('https://github.com/ada.png');
    expect(getAvatarUrl(person({ github: '   ', githubId: 7 }))).toBe('https://avatars.githubusercontent.com/u/7?v=4');
    expect(getAvatarUrl(person({ github: '', githubId: null }))).toBeNull();
  });

  test('builds a LinkedIn URL only when a value is present', () => {
    expect(getLinkedInUrl('')).toBeNull();
    expect(getLinkedInUrl('   ')).toBeNull();
    expect(getLinkedInUrl(undefined)).toBeNull();
    expect(getLinkedInUrl('ada-lovelace')).toBe('https://www.linkedin.com/in/ada-lovelace');
    expect(getLinkedInUrl('https://www.linkedin.com/in/ada')).toBe('https://www.linkedin.com/in/ada');
  });

  test('mentions recognitions in one sentence', () => {
    expect(formatRecognitionLine([])).toBeNull();
    expect(formatRecognitionLine(['TSC'])).toBe('Recognized for TSC');
    expect(formatRecognitionLine(['TSC', 'Board'])).toBe('Recognized for TSC and Board');
    expect(formatRecognitionLine(['TSC', 'Board', 'Maintainer'])).toBe('Recognized for TSC, Board, and Maintainer');
  });

  test('drops empty recognition labels', () => {
    expect(getRecognitionLabels(person({ recognitions: [{ label: 'TSC' }, { label: '  ' }] }))).toEqual(['TSC']);
    expect(getRecognitionLabels(person({ recognitions: [] }))).toEqual([]);
    expect(getRecognitionLabels(person({ recognitions: undefined }))).toEqual([]);
    expect(getRecognitionLabels(person({ recognitions: [{ label: '' }] }))).toEqual([]);
  });

  test('finds a star by id and formats the count', () => {
    expect(findStar({ years: {}, stars: [person()] }, 'ada')?.name).toBe('Ada Lovelace');
    expect(findStar({ years: {}, stars: [person()] }, 'missing')).toBeUndefined();
    expect(formatStarCount(1)).toBe('1 star');
    expect(formatStarCount(30)).toBe('30 stars');
  });
});
