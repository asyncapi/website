interface ISupportItemType {
  href: string;
  imgSrc: string;
  imgTitle: string;
  imgClass: string;
  width: number;
  height: number;
  section: number;
}

export const items: ISupportItemType[] = [
  {
    href: 'https://slack.com/media-kit',
    imgSrc: '/img/supportus/slack.webp',
    imgTitle: 'Slack - Free Standard Subscription.',
    imgClass: 'inline-block px-4 sm:h-10 rounded-lg p-2 bg-white',
    width: 2560,
    height: 653,
    section: 1
  },
  {
    href: 'https://www.netlify.com/',
    imgSrc: '/img/supportus/netlify.webp',
    imgTitle: 'Netlify - Free website deployment.',
    imgClass: 'inline-block px-4 sm:h-10 rounded-lg p-2 bg-white',
    width: 1280,
    height: 348,
    section: 1
  },
  {
    href: 'https://sonarcloud.io/',
    imgSrc: '/img/supportus/sonarcloud.webp',
    imgTitle: 'Sonarcloud - Free tier for automated project scanning.',
    imgClass: 'inline-block px-4 md:h-14 rounded-lg p-2 bg-white',
    width: 420,
    height: 120,
    section: 1
  },
  {
    href: 'https://www.digitalocean.com/press/',
    imgSrc: '/img/supportus/digitalocean.webp',
    imgTitle: 'DigitalOcean - 500 dollars on cloud services.',
    imgClass: 'inline-block px-4 sm:h-10 md:h-10 lg:h-10 rounded-lg p-2 bg-white',
    width: 547,
    height: 92,
    section: 2
  },
  {
    href: 'https://restream.io/',
    imgSrc: '/img/supportus/restream.webp',
    imgTitle: 'Restream - Free professional plan subscription.',
    imgClass: 'inline-block px-4 sm:h-10 md:h-10 lg:h-10 rounded-lg p-2 bg-white',
    width: 4096,
    height: 648,
    section: 2
  }
];
