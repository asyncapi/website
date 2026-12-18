import frontmatter from 'remark-frontmatter';
import images from 'remark-images';
import gemoji from 'remark-gemoji-to-emoji';
import a11yEmoji from '@fec/remark-a11y-emoji';
import slug from 'remark-slug';
import headingId from 'remark-heading-id';
import remarkGfm from 'remark-gfm';
import withMDX from '@next/mdx';

/**
 * Exposes the metastring of fenced code blocks (for example `{1,3-5}` in ```yaml {1,3-5}) to the `code` component.
 */
function rehypeCodeMeta() {
  const visit = (node) => {
    if (node.type === 'element' && node.tagName === 'code' && node.data?.meta) {
      node.properties.metastring = node.data.meta;
    }
    node.children?.forEach(visit);
  };

  return visit;
}

/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  pageExtensions: ['tsx', 'ts', 'md', 'mdx'],
  eslint: {
    ignoreDuringBuilds: true
  },
  output: 'export',
  serverExternalPackages: ['langium', '@mermaid-js/parser'],
  webpack(config, { isServer }) {
    if (!isServer) {
      config.resolve.fallback.fs = false;
    }

    return config;
  }
};

const mdxConfig = withMDX({
  extension: /\.mdx?$/,
  providerImportSource: "@mdx-js/react",
  options: {
    remarkPlugins: [frontmatter, gemoji, headingId, slug, images, a11yEmoji, remarkGfm],
    rehypePlugins: [rehypeCodeMeta]
  }
});

export default mdxConfig(nextConfig);
