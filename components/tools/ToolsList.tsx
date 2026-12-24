import React from 'react';

import type { ToolsListData } from '@/types/components/tools/ToolDataType';
import { HeadingTypeStyle } from '@/types/typography/Heading';
import { ParagraphTypeStyle } from '@/types/typography/Paragraph';

import Heading from '../typography/Heading';
import Paragraph from '../typography/Paragraph';
import ToolsCard from './ToolsCard';

interface ToolsListProp {
  toolsListData: ToolsListData;
}

/**
 * @description This component displays list of tools.
 *
 * @param {ToolsListProp} props - Props for the ToolsList component.
 * @param {ToolsListData} props.toolsListData - List of Tools.
 */
export default function ToolsList({ toolsListData }: ToolsListProp) {
  return (
    <div className='' data-testid='ToolsList-main'>
      {Object.keys(toolsListData).map((categoryName, index) => {
        if (toolsListData[categoryName].toolsList.length > 0) {
          return (
            <div className='my-12' key={index} id={categoryName} ref={toolsListData[categoryName].elementRef}>
              <div className='mb-4'>
                <Heading
                  typeStyle={HeadingTypeStyle.mdSemibold}
                  className='my-2 text-gray-900 dark:text-white font-bold'
                >
                  {categoryName}
                </Heading>
                <Paragraph typeStyle={ParagraphTypeStyle.md} className='text-gray-700 dark:text-gray-300'>
                  {toolsListData[categoryName].description}
                </Paragraph>
              </div>
              <hr className='my-6 border-gray-200 dark:border-gray-700' />
              <div className='flex grid-cols-3 flex-col gap-8 lg:grid'>
                {toolsListData[categoryName].toolsList.map((tool, toolIndex) => (
                  // The key identifies the tool, so a filtered list does not reuse the state of another tool's card.
                  <ToolsCard
                    key={`${tool.title}-${tool.links?.repoUrl}-${tool.description}-${toolIndex}`}
                    toolData={tool}
                  />
                ))}
              </div>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
