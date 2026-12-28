import type React from 'react';
import type { ReactElement } from 'react';

import ToolFilter, { normalizeQueryParam, ToolFilterContext } from '../context/ToolFilterContext';

interface MockRouterType {
  isReady: boolean;
  query: Record<string, string | string[] | undefined>;
}

const mockRouter: MockRouterType = {
  isReady: true,
  query: {}
};

jest.mock('next/router', () => ({
  useRouter: () => mockRouter
}));

interface MockContextState {
  isPaid: string;
  isAsyncAPIOwner: boolean;
  languages: string[];
  technologies: string[];
  categories: string[];
}

let mockState: MockContextState = {
  isPaid: 'all',
  isAsyncAPIOwner: false,
  languages: [],
  technologies: [],
  categories: []
};

const mockSetters = {
  isPaid: jest.fn((val: string) => {
    mockState.isPaid = val;
  }),
  isAsyncAPIOwner: jest.fn((val: boolean) => {
    mockState.isAsyncAPIOwner = val;
  }),
  languages: jest.fn((val: string[]) => {
    mockState.languages = val;
  }),
  technologies: jest.fn((val: string[]) => {
    mockState.technologies = val;
  }),
  categories: jest.fn((val: string[]) => {
    mockState.categories = val;
  })
};

let mockUseStateCounter = 0;

jest.mock('react', () => ({
  ...jest.requireActual<typeof React>('react'),
  useState: jest.fn((initial: unknown) => {
    mockUseStateCounter += 1;
    switch (mockUseStateCounter) {
      case 1:
        return [mockState.isPaid ?? initial, mockSetters.isPaid];
      case 2:
        return [mockState.isAsyncAPIOwner ?? initial, mockSetters.isAsyncAPIOwner];
      case 3:
        return [mockState.languages ?? initial, mockSetters.languages];
      case 4:
        return [mockState.technologies ?? initial, mockSetters.technologies];
      case 5:
        return [mockState.categories ?? initial, mockSetters.categories];
      default:
        return [initial, jest.fn()];
    }
  }),
  useEffect: jest.fn((effect: () => void) => {
    effect();
  })
}));

describe('ToolFilterContext - normalizeQueryParam', () => {
  it.each<[string, string | string[] | undefined, string[]]>([
    ['single string', 'Java', ['Java']],
    ['comma-separated string', 'Java,Python', ['Java', 'Python']],
    ['trimmed tokens', 'Node.js , React, TypeScript ', ['Node.js', 'React', 'TypeScript']],
    ['repeated query array', ['Java', 'Python'], ['Java', 'Python']],
    ['mixed array and comma-separated values', ['Java,Python', 'Go'], ['Java', 'Python', 'Go']],
    ['deduplicated repeated values', ['Java,Python', 'Java'], ['Java', 'Python']],
    ['deduplicated comma-separated values', 'Java,Java', ['Java']],
    ['undefined input', undefined, []],
    ['empty string', '', []],
    ['whitespace-only string', '   ', []],
    ['array of empty/whitespace strings', ['', '  ', ' '], []],
    ['mixed valid and empty tokens', ['Java,', ',Python', ' '], ['Java', 'Python']]
  ])('normalizes %s', (_label, input, expected) => {
    expect(normalizeQueryParam(input)).toEqual(expected);
  });
});

describe('ToolFilter Component Integration with Router Query', () => {
  const renderComponent = (): ReactElement<{ value: MockContextState }> => {
    mockUseStateCounter = 0;

    return ToolFilter({ children: null }) as ReactElement<{ value: MockContextState }>;
  };

  const expectState = (expected: MockContextState): void => {
    expect(mockSetters.isPaid).toHaveBeenCalledWith(expected.isPaid);
    expect(mockSetters.isAsyncAPIOwner).toHaveBeenCalledWith(expected.isAsyncAPIOwner);
    expect(mockSetters.languages).toHaveBeenCalledWith(expected.languages);
    expect(mockSetters.technologies).toHaveBeenCalledWith(expected.technologies);
    expect(mockSetters.categories).toHaveBeenCalledWith(expected.categories);
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseStateCounter = 0;
    mockState = {
      isPaid: 'all',
      isAsyncAPIOwner: false,
      languages: [],
      technologies: [],
      categories: []
    };
    mockRouter.isReady = true;
    mockRouter.query = {};
  });

  it('does not update state when router is not ready', () => {
    mockRouter.isReady = false;
    mockRouter.query = { langs: 'Java' };

    renderComponent();

    expect(mockSetters.isPaid).not.toHaveBeenCalled();
    expect(mockSetters.languages).not.toHaveBeenCalled();
  });

  it.each<[string, Record<string, string | string[] | undefined>, MockContextState]>([
    ['empty query', {}, { isPaid: 'all', isAsyncAPIOwner: false, languages: [], technologies: [], categories: [] }],
    [
      'single values',
      { langs: 'Java', techs: 'Node.js', categories: 'APIs', pricing: 'free', owned: 'true' },
      { isPaid: 'free', isAsyncAPIOwner: true, languages: ['Java'], technologies: ['Node.js'], categories: ['APIs'] }
    ],
    [
      'comma-separated values',
      { langs: 'Java,Python', techs: 'Node.js,React', categories: 'APIs,DSL', pricing: 'paid', owned: 'true' },
      {
        isPaid: 'paid',
        isAsyncAPIOwner: true,
        languages: ['Java', 'Python'],
        technologies: ['Node.js', 'React'],
        categories: ['APIs', 'DSL']
      }
    ],
    [
      'repeated query parameter arrays',
      {
        langs: ['Java', 'Python'],
        techs: ['Node.js', 'React'],
        categories: ['APIs', 'DSL'],
        pricing: ['free', 'paid'],
        owned: ['true', 'true']
      },
      {
        isPaid: 'free',
        isAsyncAPIOwner: true,
        languages: ['Java', 'Python'],
        technologies: ['Node.js', 'React'],
        categories: ['APIs', 'DSL']
      }
    ],
    [
      'mixed repeated arrays and comma-separated values',
      {
        langs: ['Java,Python', 'Go'],
        techs: ['Node.js,React', 'TypeScript'],
        categories: ['APIs,DSL', 'Editors'],
        pricing: ['free,paid', 'all'],
        owned: ['true,false', 'true']
      },
      {
        isPaid: 'free',
        isAsyncAPIOwner: true,
        languages: ['Java', 'Python', 'Go'],
        technologies: ['Node.js', 'React', 'TypeScript'],
        categories: ['APIs', 'DSL', 'Editors']
      }
    ],
    [
      'deduplicated query parameters',
      { langs: ['Java,Python', 'Java'], techs: 'Node.js,Node.js', categories: ['APIs', 'APIs'] },
      {
        isPaid: 'all',
        isAsyncAPIOwner: false,
        languages: ['Java', 'Python'],
        technologies: ['Node.js'],
        categories: ['APIs']
      }
    ],
    [
      'empty query parameters',
      { langs: '', techs: '', categories: '', pricing: '', owned: 'false' },
      { isPaid: 'all', isAsyncAPIOwner: false, languages: [], technologies: [], categories: [] }
    ]
  ])('normalizes %s without throwing', (_label, query, expected) => {
    mockRouter.query = query;

    expect(() => renderComponent()).not.toThrow();
    expectState(expected);
  });

  it('renders ToolFilterContext.Provider with updated state values', () => {
    mockRouter.query = {
      langs: ['Java', 'Python'],
      techs: 'Node.js',
      categories: 'APIs',
      pricing: 'free',
      owned: 'true'
    };

    renderComponent();
    const element = renderComponent();

    expect(element.type).toBe(ToolFilterContext.Provider);
    expect(element.props.value).toEqual({
      isPaid: 'free',
      isAsyncAPIOwner: true,
      languages: ['Java', 'Python'],
      technologies: ['Node.js'],
      categories: ['APIs']
    });
  });
});
