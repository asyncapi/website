import { useRouter } from 'next/router';
import React, { createContext, useEffect, useState } from 'react';

interface ToolFilterContextProps {
  isPaid: string;
  isAsyncAPIOwner: boolean;
  languages: string[];
  technologies: string[];
  categories: string[];
}

export const ToolFilterContext = createContext<ToolFilterContextProps>({
  isPaid: 'all',
  isAsyncAPIOwner: false,
  languages: [],
  technologies: [],
  categories: []
});

/**
 * @description Normalizes a query parameter into an array of string values.
 * Handles single strings, comma-separated strings, and repeated query parameter arrays.
 * Deduplicates normalized values to ensure consistent filter state.
 *
 * @param param - Query parameter value from router.query.
 * @returns Array of unique, non-empty, trimmed string values.
 */
export function normalizeQueryParam(param: string | string[] | undefined): string[] {
  if (!param) return [];

  const rawValues = Array.isArray(param) ? param : [param];

  return Array.from(
    new Set(
      rawValues
        .flatMap((value) => value.split(','))
        .map((item) => item.trim())
        .filter((item) => item.length > 0)
    )
  );
}

/**
 * @description This component provides the context for the tool filter.
 * @param props.children - The children to be rendered.
 */
function ToolFilter({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isPaid, setIsPaid] = useState<string>('all');
  const [isAsyncAPIOwner, setIsAsyncAPIOwner] = useState<boolean>(false);
  const [languages, setLanguages] = useState<string[]>([]);
  const [technologies, setTechnologies] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  // useEffect has been used to apply filters to the tool on each change of router query
  useEffect(() => {
    if (!router || !router.isReady) return;

    const { pricing, owned, langs, techs, categories: Categories } = router.query;

    const normalizedPricing = normalizeQueryParam(pricing);
    const normalizedOwned = normalizeQueryParam(owned);

    setIsPaid(normalizedPricing[0] || 'all');
    setIsAsyncAPIOwner(normalizedOwned.includes('true'));
    setLanguages(normalizeQueryParam(langs));
    setTechnologies(normalizeQueryParam(techs));
    setCategories(normalizeQueryParam(Categories));
  }, [router]);

  return (
    <ToolFilterContext.Provider value={{ isPaid, isAsyncAPIOwner, languages, technologies, categories }}>
      {children}
    </ToolFilterContext.Provider>
  );
}

export default ToolFilter;
