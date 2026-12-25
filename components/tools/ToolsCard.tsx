import React, { useEffect, useRef, useState } from 'react';

import type { ToolData, VisibleDataListType } from '@/types/components/tools/ToolDataType';
import { HeadingTypeStyle } from '@/types/typography/Heading';
import { ParagraphTypeStyle } from '@/types/typography/Paragraph';

import Data from '../../scripts/tools/tools-schema.json';
import Heading from '../typography/Heading';
import Paragraph from '../typography/Paragraph';
import { CardData } from './CardData';
import Tag from './Tags';

interface ToolsCardProp {
  toolData: ToolData;
}

/**
 * @description This component displays a card for a tool.
 *
 * @param {ToolsCardProp} props - Props for the ToolsCard component.
 * @param {ToolData} props.toolData - Data of the tool.
 */
export default function ToolsCard({ toolData }: ToolsCardProp) {
  const [showDescription, setShowDescription] = useState<boolean>(false);
  const [isTruncated, setIsTruncated] = useState<boolean>(false);
  const [readMore, setReadMore] = useState<boolean>(false);
  const descriptionRef = useRef<HTMLSpanElement>(null);
  const descriptionTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Decide whether to show full description or not in the card based on
  // the number of lines occupied by the description. This is checked on hover, because
  // filters, font loading and window resizing can change it after the card is mounted.
  const handleDescriptionHover = () => {
    clearTimeout(descriptionTimer.current);

    const element = descriptionRef.current;
    const truncated = element !== null && element.scrollHeight > element.clientHeight;

    setIsTruncated(truncated);

    if (truncated) {
      descriptionTimer.current = setTimeout(() => setShowDescription(true), 500);
    }
  };

  // Do not open the popup if the user leaves the description before the delay is over.
  const handleDescriptionLeave = () => clearTimeout(descriptionTimer.current);

  // Cancel the pending popup if the card is removed, for example by a filter.
  useEffect(() => () => clearTimeout(descriptionTimer.current), []);

  let onGit = false;

  if (toolData?.links?.repoUrl) {
    const url = new URL(toolData.links.repoUrl);

    onGit = url.host === 'github.com';
  }

  const [visible, setVisible] = useState<VisibleDataListType>({
    lang: false,
    tech: false,
    desc: false
  });

  return (
    <div className='relative z-0 flex h-auto flex-col overflow-visible rounded-xl border border-gray-200 bg-white shadow-md transition-all duration-300 hover:z-30 hover:scale-[1.02] hover:border-gray-300 hover:shadow-xl dark:border-gray-700 dark:bg-dark-card dark:shadow-xl dark:hover:border-gray-600 dark:hover:shadow-2xl'>
      <div className='mb-6 px-6 pt-8'>
        <div className='flex flex-col gap-2'>
          <div className='grid w-full grid-cols-[minmax(0,1fr)_auto] items-start gap-3'>
            <Heading typeStyle={HeadingTypeStyle.smSemibold} className='min-w-0 break-words dark:text-white'>
              {toolData.title}
            </Heading>
            <div
              className='size-fit max-w-full whitespace-nowrap rounded-lg border border-green-600
                bg-green-100 px-2 py-1 text-center text-xs font-semibold text-green-700 shadow-sm
                dark:border-green-500 dark:bg-green-900/30 dark:text-green-400'
              onMouseEnter={() =>
                setTimeout(() => {
                  if (!visible.desc) setVisible({ ...visible, desc: true });
                }, 400)
              }
            >
              <span
                className='group relative'
                onMouseLeave={() =>
                  setTimeout(() => {
                    if (visible.desc) setVisible({ ...visible, desc: false });
                  }, 300)
                }
              >
                {toolData.filters?.hasCommercial === false ? 'Open Source' : 'Commercial'}
                {visible.desc && (
                  <span
                    className='absolute right-0 top-8 z-50 w-56 whitespace-normal break-words rounded-lg border
                    border-gray-200 bg-white px-3 py-2 text-left text-xs leading-5 text-gray-700 shadow-xl
                    dark:border-gray-600 dark:bg-dark-card dark:text-gray-300 dark:shadow-2xl'
                  >
                    {Data.properties.filters.properties.hasCommercial.description}
                  </span>
                )}
              </span>
            </div>
          </div>
          <div className='relative'>
            <Paragraph typeStyle={ParagraphTypeStyle.sm} className='dark:text-gray-300'>
              <span
                className={`w-full ${isTruncated ? 'cursor-pointer' : ''}`}
                onMouseEnter={handleDescriptionHover}
                onMouseLeave={handleDescriptionLeave}
              >
                <span ref={descriptionRef} className='line-clamp-3'>
                  {toolData.description}
                </span>
              </span>
            </Paragraph>

            {showDescription && (
              <div
                className='absolute top-0 z-10 w-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-dark-card p-3 shadow-xl dark:shadow-2xl rounded-lg'
                onMouseLeave={() => setShowDescription(false)}
              >
                <Paragraph typeStyle={ParagraphTypeStyle.sm} className='dark:text-gray-300'>
                  {toolData.description}
                </Paragraph>
              </div>
            )}
          </div>
        </div>
      </div>
      <hr className='mx-6 border-gray-200 dark:border-gray-700' />
      <div className='grow'>
        {toolData.filters?.language || toolData?.filters?.technology?.length ? (
          <div className='my-6'>
            {toolData?.filters?.language?.length !== 0 && (
              <div className='mx-6 flex flex-col gap-2'>
                <CardData
                  className='text-sm dark:text-gray-300'
                  heading='LANGUAGE'
                  data={Data.properties.filters.properties.language.description}
                  type='lang'
                  visible={visible}
                  setVisible={setVisible}
                  read={readMore}
                  setRead={setReadMore}
                />
                <div className='flex gap-2 flex-wrap'>
                  {toolData.filters?.language &&
                    toolData.filters?.language.map((item, index) => (
                      <Tag key={index} name={item.name} bgColor={item.color} borderColor={item.borderColor} />
                    ))}
                </div>
              </div>
            )}
            {toolData.filters.technology?.length !== 0 && (
              <div className='mx-6 my-4 flex flex-col gap-2'>
                <CardData
                  className='text-sm dark:text-gray-300'
                  heading='TECHNOLOGIES'
                  data={Data.properties.filters.properties.technology.description}
                  type='tech'
                  visible={visible}
                  setVisible={setVisible}
                  read={readMore}
                  setRead={setReadMore}
                />
                <div className='flex flex-wrap gap-2'>
                  {toolData.filters?.technology &&
                    toolData.filters.technology.map((item, index) => (
                      <Tag key={index} name={item.name} bgColor={item.color} borderColor={item.borderColor} />
                    ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className='relative size-full p-8 text-center text-gray-700 dark:text-gray-400'>
            <div className='absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2'>
              {' '}
              No further details provided{' '}
            </div>
          </div>
        )}
      </div>
      {(toolData?.links?.repoUrl || toolData?.links?.websiteUrl || toolData?.links?.docsUrl) && (
        <>
          <hr className='border-gray-200 dark:border-gray-700' />
          <div className='flex divide-x divide-gray-200 dark:divide-gray-700'>
            {toolData.links.repoUrl &&
              (onGit ? (
                <a
                  className='w-full cursor-pointer px-1 py-6 text-center hover:bg-gray-100 dark:hover:bg-dark-background transition-colors duration-200 group'
                  href={toolData.links.repoUrl}
                  target='_blank'
                  rel='noreferrer'
                  data-testid='ToolsCard-repoUrl'
                >
                  <div className='m-auto flex w-fit gap-2 items-center'>
                    <img
                      src='/img/logos/github-black.svg'
                      alt='GitHub'
                      className='w-5 dark:invert group-hover:scale-110 transition-transform duration-200'
                    />
                    <div className='text-sm text-gray-700 dark:text-gray-300 font-medium'>View Github</div>
                  </div>
                </a>
              ) : (
                <a
                  className='w-full cursor-pointer px-1 py-6 text-center hover:bg-gray-100 dark:hover:bg-dark-background transition-colors duration-200 group'
                  href={toolData.links.repoUrl}
                  target='_blank'
                  rel='noreferrer'
                >
                  <div className='m-auto flex w-fit gap-2 items-center'>
                    <div className='text-sm text-gray-700 dark:text-gray-300 font-medium'>View Source Code</div>
                  </div>
                </a>
              ))}
            {toolData.links.websiteUrl && (
              <a
                className='w-full cursor-pointer px-1 py-6 text-center hover:bg-gray-100 dark:hover:bg-dark-background transition-colors duration-200 group'
                href={toolData.links.websiteUrl}
                target='_blank'
                rel='noreferrer'
                data-testid='ToolsCard-websiteUrl'
              >
                <div className='m-auto flex w-fit gap-2 items-center'>
                  <img
                    src='/img/illustrations/icons/share.svg'
                    alt='Share'
                    className='w-5 dark:invert group-hover:scale-110 transition-transform duration-200'
                  />
                  <div className='text-sm text-gray-700 dark:text-gray-300 font-medium'>Visit Website</div>
                </div>
              </a>
            )}
            {toolData.links.docsUrl && (
              <a
                className='w-full cursor-pointer px-1 py-6 text-center hover:bg-gray-100 dark:hover:bg-dark-background transition-colors duration-200 group'
                href={toolData.links.docsUrl}
                target='_blank'
                rel='noreferrer'
                data-testid='ToolsCard-docsUrl'
              >
                <div className='m-auto flex w-fit gap-2 items-center'>
                  <img
                    src='/img/illustrations/icons/docs-icon.svg'
                    alt='Docs'
                    className='w-5 dark:invert group-hover:scale-110 transition-transform duration-200'
                  />
                  <div className='text-sm text-gray-700 dark:text-gray-300 font-medium'>Visit Docs</div>
                </div>
              </a>
            )}
          </div>
        </>
      )}
    </div>
  );
}
