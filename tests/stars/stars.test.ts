import starsConfigJson from '../../config/STARS.json';
import type { Star, StarsConfig } from '../../types/pages/community/Stars';
import {
  findStar,
  formatRecognitionLine,
  formatStarCount,
  getAvatarUrl,
  getGivenName,
  getInitials,
  getLinkedInUrl,
  getRecognitionLabels,
  getStarIntro,
  getStarsConfigIssues,
  getStarThankYou,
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

  test('uses a custom thank-you and intro, and otherwise the class defaults', () => {
    expect(getGivenName('V Thulisile Sibanda')).toBe('Thulisile');
    expect(getStarThankYou(person({ name: 'Prince Rajpoot' }), 2026)).toBe(
      'Thank you Prince for being an AsyncAPI Star 2026.'
    );
    expect(getStarThankYou(person({ thankYou: '  ' }), 2026)).toBe('Thank you Ada for being an AsyncAPI Star 2026.');
    expect(getStarThankYou(person({ thankYou: 'Thanks for the reviews.' }), 2026)).toBe('Thanks for the reviews.');
    expect(getStarIntro(person(), 'Community members recognized for their help throughout 2026.')).toBe(
      'Community members recognized for their help throughout 2026.'
    );
    expect(getStarIntro(person({ intro: 'Led the website work.' }), 'Class line')).toBe('Led the website work.');
    expect(getStarIntro(person({ intro: '   ' }), '')).toBe('');
  });

  test('mentions recognitions in one sentence', () => {
    expect(formatRecognitionLine([])).toBeNull();
    expect(formatRecognitionLine(['TSC'])).toBe('Recognized for TSC');
    expect(formatRecognitionLine(['TSC', 'Board'])).toBe('Recognized for TSC and Board');
    expect(formatRecognitionLine(['TSC', 'Board', 'Maintainer'])).toBe('Recognized for TSC, Board, and Maintainer');
  });

  test('drops empty recognition labels', () => {
    expect(getRecognitionLabels(person({ recognition: { labels: ['TSC', '  '] } }))).toEqual(['TSC']);
    expect(getRecognitionLabels(person({ recognition: { labels: [] } }))).toEqual([]);
    expect(getRecognitionLabels(person({ recognition: undefined }))).toEqual([]);
    expect(getRecognitionLabels(person({ recognition: { labels: [''] } }))).toEqual([]);
  });

  test('finds a star by id and formats the count', () => {
    expect(findStar({ years: {}, stars: [person()] }, 'ada')?.name).toBe('Ada Lovelace');
    expect(findStar({ years: {}, stars: [person()] }, 'missing')).toBeUndefined();
    expect(formatStarCount(1)).toBe('1 star');
    expect(formatStarCount(30)).toBe('30 stars');
  });
});
