interface DocLike {
  title: string;
  slug?: string;
  href?: string;
  isSection?: boolean;
}

export interface Breadcrumb {
  title: string;
  slug: string;
  href: string;
  isCurrent: boolean;
}

/**
 * @description Builds the breadcrumb trail for a docs page from its slug and the
 * list of docs. Every ancestor section slug (e.g. `/docs/concepts`) is resolved
 * to its section title, ending with the current page title. A section without a
 * page of its own (e.g. `/docs/reference/specification`) has an `href` to one of
 * its pages, and its crumb links there.
 *
 * @param {DocLike[]} docs - The full list of docs (from `getAllPosts().docs`).
 * @param {DocLike} post - The docs page currently being rendered.
 * @returns {Breadcrumb[]} The ordered breadcrumb trail, starting from `Docs`.
 */
export default function getDocsBreadcrumbs(docs: DocLike[], post: DocLike): Breadcrumb[] {
  const sectionBySlug = new Map<string, DocLike>();

  docs.forEach((doc) => {
    if (doc.isSection && doc.slug) {
      sectionBySlug.set(doc.slug, doc);
    }
  });

  const crumbs: Breadcrumb[] = [{ title: 'Docs', slug: '/docs', href: '/docs', isCurrent: false }];

  if (post.slug !== '/docs' && !post.slug?.startsWith('/docs/')) {
    return crumbs;
  }

  const segments = post.slug.split('/').filter(Boolean);
  let prefix = '';

  segments.forEach((segment, index) => {
    prefix += `/${segment}`;

    // The first segment is `docs`, which is already covered by the root crumb.
    if (index === 0) return;

    const isCurrent = index === segments.length - 1;

    if (isCurrent) {
      crumbs.push({ title: post.title, slug: post.slug as string, href: post.slug as string, isCurrent: true });

      return;
    }

    const section = sectionBySlug.get(prefix);

    if (section) {
      crumbs.push({ title: section.title, slug: prefix, href: section.href || prefix, isCurrent: false });
    }
  });

  return crumbs;
}
