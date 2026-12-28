import '../styles/globals.css';

import type { AppProps } from 'next/app';
import Head from 'next/head';
import { appWithTranslation } from 'next-i18next';
import React, { useEffect } from 'react';

import AlgoliaSearch from '@/components/AlgoliaSearch';
import ScrollButton from '@/components/buttons/ScrollButton';
import Banner from '@/components/campaigns/Banner';
import ErrorBoundary from '@/components/error/ErrorBoundary';
import Footer from '@/components/footer/Footer';
import Layout from '@/components/layout/Layout';
import NavBar from '@/components/navigation/NavBar';
import StickyNavbar from '@/components/navigation/StickyNavbar';
import AppContext from '@/context/AppContext';
import { defaultLanguage, languages } from '@/utils/i18n';

/**
 * @description The MyApp component is the root component for the application.
 */
function MyApp({ Component, pageProps, router }: AppProps) {
  const queryLang = router.query.lang;
  const lang = typeof queryLang === 'string' && languages.includes(queryLang) ? queryLang : defaultLanguage;

  // _document sets <html lang> only for the first page load; keep it in sync on client-side navigation.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <AppContext.Provider value={{ path: router.asPath }}>
      {/* <MDXProvider components={mdxComponents}> */}
      <Head>
        <script async defer src='https://buttons.github.io/buttons.js'></script>
      </Head>
      <AlgoliaSearch>
        <div className='flex min-h-screen flex-col'>
          <Banner />
          <StickyNavbar>
            <NavBar className='mx-auto block max-w-screen-xl px-4 sm:px-6 lg:px-8' />
          </StickyNavbar>

          <ErrorBoundary>
            <Layout>
              <Component {...pageProps} />
              <ScrollButton />
            </Layout>
          </ErrorBoundary>
          <div className='mt-auto dark:bg-dark-background'>
            <Footer />
          </div>
        </div>
      </AlgoliaSearch>
      {/* </MDXProvider> */}
    </AppContext.Provider>
  );
}

export default appWithTranslation(MyApp);
