import Link from 'next/link';
import React from 'react';

import { HeadingLevel, HeadingTypeStyle } from '@/types/typography/Heading';
import { ParagraphTypeStyle } from '@/types/typography/Paragraph';

import Header from '../../components/community/Header';
import Hero from '../../components/community/Hero';
import ToolingsShowcase from '../../components/community/ToolingsShowcase';
import IconArrowRightStroke from '../../components/icons/ArrowRightStroke';
import IconBadgeCheckmark from '../../components/icons/BadgeCheckmark';
import IconExternalLink from '../../components/icons/ExternalLink';
import IconStar from '../../components/icons/Star';
import GenericLayout from '../../components/layout/GenericLayout';
import NewsletterSubscribe from '../../components/NewsletterSubscribe';
import ThemeImage from '../../components/ThemeImage';
import Heading from '../../components/typography/Heading';
import Paragraph from '../../components/typography/Paragraph';

/**
 * @description This component displays the Community Index Page.
 */
export default function CommunityIndexPage() {
  const image = '/img/social/community.webp';

  return (
    <GenericLayout
      title='AsyncAPI Community Meetings'
      description='The home for developer communities'
      image={image}
      wide
    >
      <div className='mt-15 md:hidden'>
        <Header />
      </div>
      <Hero />

      {/* CTA Section - Contribute & Committee */}
      <div className='mt-10 md:mt-0 bg-secondary-100 dark:bg-dark-card rounded-3xl py-20 px-6 md:px-12'>
        <div className='max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 lg:gap-16'>
          {/* Left Content */}
          <div className='flex-1 space-y-12'>
            {/* Contribute to Hot Issues */}
            <div className='space-y-4'>
              <Heading
                level={HeadingLevel.h2}
                typeStyle={HeadingTypeStyle.lg}
                className='text-gray-900 dark:text-dark-heading font-bold'
              >
                Explore and Contribute to Hot Issues
              </Heading>
              <Paragraph typeStyle={ParagraphTypeStyle.md} className='text-gray-700 dark:text-gray-300'>
                Discover over 100s of interesting issues, suitable for new and existing contributors.
              </Paragraph>
              <a
                href='https://github.com/search?q=is%3Aissue+is%3Aopen+org%3Aasyncapi+label%3A%22good+first+issue%22&type=issues'
                target='_blank'
                rel='noopener noreferrer'
                className='inline-flex items-center px-6 py-3 text-secondary-500 dark:text-secondary-400 border-2 border-secondary-500 dark:border-secondary-400 rounded-lg hover:bg-secondary-500 hover:text-white dark:hover:bg-secondary-500 dark:hover:text-white transition-all font-medium group'
              >
                <IconExternalLink className='w-5 h-5 mr-2 transform group-hover:translate-x-1 transition-transform' />
                View on GitHub
              </a>
            </div>

            {/* Become a Committee Member */}
            <div className='space-y-4'>
              <Heading
                level={HeadingLevel.h2}
                typeStyle={HeadingTypeStyle.lg}
                className='text-gray-900 dark:text-dark-heading font-bold'
              >
                Become a Committee Member
              </Heading>
              <Paragraph typeStyle={ParagraphTypeStyle.md} className='text-gray-700 dark:text-gray-300'>
                Learn how to become a Technical Steering Committee (TSC) member and see our current members.
              </Paragraph>
              <Link
                href='/community/tsc'
                className='inline-flex items-center px-6 py-3 text-secondary-500 dark:text-secondary-400 border-2 border-secondary-500 dark:border-secondary-400 rounded-lg hover:bg-secondary-500 hover:text-white dark:hover:bg-secondary-500 dark:hover:text-white transition-all font-medium group'
              >
                <IconArrowRightStroke className='w-5 h-5 mr-2 transform group-hover:translate-x-1 transition-transform' />
                Learn More
              </Link>
            </div>

            <div className='space-y-4'>
              <Heading
                level={HeadingLevel.h2}
                typeStyle={HeadingTypeStyle.lg}
                className='text-gray-900 dark:text-dark-heading font-bold'
              >
                AsyncAPI Stars
              </Heading>
              <Paragraph typeStyle={ParagraphTypeStyle.md} className='text-gray-700 dark:text-gray-300'>
                Recognize community members who helped throughout the year.
              </Paragraph>
              <Link
                href='/community/stars'
                className='inline-flex items-center px-6 py-3 text-secondary-500 dark:text-secondary-400 border-2 border-secondary-500 dark:border-secondary-400 rounded-lg hover:bg-secondary-500 hover:text-white dark:hover:bg-secondary-500 dark:hover:text-white transition-all font-medium group'
              >
                <IconStar className='w-5 h-5 mr-2' />
                Meet the Stars
              </Link>
            </div>
          </div>

          {/* Right Preview Image */}
          <div className='flex-1 w-full lg:max-w-2xl'>
            <div className='relative bg-white dark:bg-dark-card rounded-lg shadow-2xl dark:shadow-primary-500/20 overflow-hidden border border-gray-200 dark:border-gray-700'>
              <ThemeImage
                lightSrc='/img/community/github-org-light.webp'
                darkSrc='/img/community/github-org-dark.webp'
                alt='AsyncAPI GitHub Community Preview'
              />
            </div>
          </div>
        </div>
      </div>

      {/* AsyncAPI Slack Section */}
      <div className='mt-20 py-20 px-6 md:px-12'>
        <div className='max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 lg:gap-16'>
          {/* Left Content */}
          <div className='flex-1 space-y-6'>
            <Heading
              level={HeadingLevel.h1}
              typeStyle={HeadingTypeStyle.xl}
              className='text-gray-900 dark:text-dark-heading font-bold'
            >
              AsyncAPI Slack
            </Heading>
            <Paragraph typeStyle={ParagraphTypeStyle.lg} className='text-gray-700 dark:text-gray-300 leading-relaxed'>
              AsyncAPI&apos;s incredible community of developers, designers, technical writers, and more hail from over
              83 countries. We actively contribute, collaborate, and mentor others on how to build with AsyncAPI.
            </Paragraph>
            <a
              href='https://asyncapi.com/slack-invite'
              target='_blank'
              rel='noopener noreferrer'
              className='inline-flex items-center px-8 py-4 bg-primary-500 hover:bg-primary-600 dark:bg-primary-500 dark:hover:bg-primary-600 text-white rounded-lg transition-all font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
            >
              Join the Slack Community
            </a>
          </div>

          {/* Right Slack Screenshot */}
          <div className='flex-1 w-full lg:max-w-2xl'>
            <div className='relative rounded-lg shadow-2xl dark:shadow-primary-500/20 overflow-hidden'>
              <ThemeImage
                lightSrc='/img/community/slack-introductions-light.webp'
                darkSrc='/img/community/slack-introductions-dark.webp'
                alt='AsyncAPI Slack Community Screenshot'
              />
            </div>
          </div>
        </div>
      </div>

      {/* Community Meetings & Events Section */}
      <div className='mt-20 bg-primary-100 dark:bg-dark-card rounded-3xl py-20 px-6 md:px-12'>
        <div className='max-w-7xl mx-auto'>
          {/* Top Content */}
          <div className='mb-12'>
            <Heading
              level={HeadingLevel.h2}
              typeStyle={HeadingTypeStyle.lg}
              className='text-gray-900 dark:text-dark-heading font-bold mb-6'
            >
              AsyncAPI Community Meetings & Events
            </Heading>
            <Paragraph
              typeStyle={ParagraphTypeStyle.lg}
              className='text-gray-700 dark:text-gray-300 leading-relaxed mb-6 max-w-4xl'
            >
              Join an AsyncAPI meeting from anywhere in the world! We host both live and recorded community events. You
              can also sign up for our community newsletter to stay up-to-date on all meetings and events.
            </Paragraph>
            <Link
              href='/community/events-and-updates'
              className='inline-flex items-center px-8 py-4 bg-primary-500 hover:bg-primary-600 dark:bg-primary-500 dark:hover:bg-primary-600 text-white rounded-lg transition-all font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
            >
              Explore Events
            </Link>
          </div>

          {/* Bottom Slack Events Screenshot */}
          <div className='mt-12 flex justify-center'>
            <div className='relative rounded-lg shadow-2xl dark:shadow-primary-500/20 overflow-hidden bg-white dark:bg-gray-800 max-w-4xl w-full'>
              <ThemeImage
                lightSrc='/img/community/slack-events-light.webp'
                darkSrc='/img/community/slack-events-dark.webp'
                alt='AsyncAPI Community Events and Meetings'
              />
            </div>
          </div>
        </div>
      </div>

      {/* Ambassador Programs Section */}
      <div className='mt-20 py-12 px-6 md:px-12 bg-gray-50 dark:bg-dark-background'>
        <div className='max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-8 lg:gap-12'>
          {/* Left Content */}
          <div className='flex-1 space-y-4'>
            <Heading
              level={HeadingLevel.h2}
              typeStyle={HeadingTypeStyle.lg}
              className='text-gray-900 dark:text-dark-heading font-bold'
            >
              Ambassador Programs
            </Heading>
            <Paragraph typeStyle={ParagraphTypeStyle.md} className='text-gray-700 dark:text-gray-300 leading-relaxed'>
              Launch OSS community programs that your community is proud to participate in. Let&apos;s build thriving
              OSS communities together!
            </Paragraph>
            <Link
              href='/community/ambassadors'
              className='inline-flex items-center px-6 py-3 bg-primary-500 hover:bg-primary-600 dark:bg-primary-500 dark:hover:bg-primary-600 text-white rounded-lg transition-all font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
            >
              Become an Ambassador
            </Link>
          </div>

          {/* Right Image */}
          <div className='flex-shrink-0'>
            <div className='relative w-72 lg:w-96 rounded-xl overflow-hidden shadow-2xl dark:shadow-primary-500/20'>
              <img src='/img/social/woman.jpg' alt='AsyncAPI Ambassador' className='w-full h-auto object-cover' />
            </div>
          </div>
        </div>
      </div>

      {/* Our Goals, Financials, and Merchandising Section */}
      <div className='mt-20 py-20 px-6 md:px-12'>
        <div className='max-w-7xl mx-auto'>
          {/* Section Title */}
          <Heading
            level={HeadingLevel.h1}
            typeStyle={HeadingTypeStyle.lg}
            className='text-gray-900 dark:text-dark-heading font-bold mb-12 text-center lg:text-left'
          >
            Our Goals, Financials, and Merchandising
          </Heading>

          {/* Cards Grid */}
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
            {/* Community Goal Card */}
            <a
              href='https://github.com/asyncapi/community/blob/master/docs/030-project-vision-strategy-goals/2026_Community_Goals.md'
              target='_blank'
              rel='noopener noreferrer'
              className='relative group bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all border border-purple-200 dark:border-purple-700 hover:scale-[1.02] cursor-pointer'
            >
              <div className='absolute top-6 right-6'>
                <IconExternalLink className='w-8 h-8 text-purple-400 dark:text-purple-300 group-hover:text-purple-500 dark:group-hover:text-purple-200 transition-colors' />
              </div>
              <div className='mb-6'>
                <IconBadgeCheckmark className='w-12 h-12 text-purple-600 dark:text-purple-400' />
              </div>
              <Heading
                level={HeadingLevel.h3}
                typeStyle={HeadingTypeStyle.md}
                className='text-purple-900 dark:text-purple-100 font-bold mb-3'
              >
                Community Goal
              </Heading>
              <Paragraph typeStyle={ParagraphTypeStyle.sm} className='text-purple-800 dark:text-purple-200'>
                Help us in achieving our 2026 AsyncAPI community building and maintenance goals.
              </Paragraph>
            </a>

            {/* commenting this out because we have closed our swags store */}
            {/* Swags & Goodies Card
            <a
              href='https://www.store.asyncapi.com/'
              target='_blank'
              rel='noopener noreferrer'
              className='relative group bg-gradient-to-br from-pink-50 to-pink-100 dark:from-pink-900/20 dark:to-pink-800/20 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all border border-pink-200 dark:border-pink-700 hover:scale-[1.02] cursor-pointer'
            >
              <div className='absolute top-6 right-6'>
                <IconExternalLink className='w-8 h-8 text-pink-400 dark:text-pink-300 group-hover:text-pink-500 dark:group-hover:text-pink-200 transition-colors' />
              </div>
              <div className='mb-6'>
                <IconBadgeCheckmark className='w-12 h-12 text-pink-600 dark:text-pink-400' />
              </div>
              <Heading
                level={HeadingLevel.h3}
                typeStyle={HeadingTypeStyle.md}
                className='text-pink-900 dark:text-pink-100 font-bold mb-3'
              >
                Swags & Goodies
              </Heading>
              <Paragraph typeStyle={ParagraphTypeStyle.sm} className='text-pink-800 dark:text-pink-200'>
                Explore our swag collection of AsyncAPI-themed t-shirts and goodies.
              </Paragraph>
            </a> */}

            {/* Finance Card */}
            <Link
              href='/finance'
              className='relative group bg-gradient-to-br from-cyan-50 to-cyan-100 dark:from-cyan-900/20 dark:to-cyan-800/20 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all border border-cyan-200 dark:border-cyan-700 hover:scale-[1.02] cursor-pointer block'
            >
              <div className='absolute top-6 right-6'>
                <IconExternalLink className='w-8 h-8 text-cyan-400 dark:text-cyan-300 group-hover:text-cyan-500 dark:group-hover:text-cyan-200 transition-colors' />
              </div>
              <div className='mb-6'>
                <IconBadgeCheckmark className='w-12 h-12 text-cyan-600 dark:text-cyan-400' />
              </div>
              <Heading
                level={HeadingLevel.h3}
                typeStyle={HeadingTypeStyle.md}
                className='text-cyan-900 dark:text-cyan-100 font-bold mb-3'
              >
                Finance
              </Heading>
              <Paragraph typeStyle={ParagraphTypeStyle.sm} className='text-cyan-800 dark:text-cyan-200'>
                Explore our transparent finance section for a detailed analysis of our project&apos;s budget. See how we
                track expenses and gain insights into funds allocation.
              </Paragraph>
            </Link>
          </div>
        </div>
      </div>

      {/* Toolings Showcase Section */}
      <ToolingsShowcase />

      {/* Newsletter Subscribe Section */}
      <div className='mt-20 rounded-lg bg-dark py-12 md:mt-20' data-testid='CommunityCard-subscribe'>
        <NewsletterSubscribe dark />
      </div>
    </GenericLayout>
  );
}
