import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import { TabsClient } from './tabs-client';

interface TabProps {
  title: string;
  children?: ReactNode;
}

export function Tab({ children }: TabProps) {
  return <>{children}</>;
}

export function Tabs({ children }: { children?: ReactNode }) {
  const tabs = Children.toArray(children).filter(isValidElement) as ReactElement<TabProps>[];
  return (
    <TabsClient
      variant="tabs"
      titles={tabs.map((tab) => tab.props.title)}
      panels={tabs.map((tab) => (
        <div key={tab.key} className="prose-tab">
          {tab.props.children}
        </div>
      ))}
    />
  );
}
