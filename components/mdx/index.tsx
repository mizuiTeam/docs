import type { MDXComponents } from 'mdx/types';
import { Accordion, AccordionGroup, Expandable } from './accordion';
import { CheckCallout, Danger, GenericCallout, Info, Note, Tip, Warning } from './callout';
import { Card, CardGroup } from './card';
import { CodeBlock, CodeGroup } from './code';
import { ParamField, ResponseField } from './field';
import { Frame } from './frame';
import { H2, H3, H4 } from './heading';
import { Icon } from './icon';
import { ContentImage } from './image';
import { Latex } from './latex';
import { MdxLink } from './link';
import { PanelMenu, PanelMenuItem } from './panel-menu';
import { Step, Steps } from './steps';
import { Table } from './table';
import { Tab, Tabs } from './tabs';
import { Tooltip } from './tooltip';

/**
 * Componentes disponíveis nos .mdx, com os mesmos nomes e props do Mintlify.
 * Para criar um novo, adicione-o aqui e ele passa a valer em todas as páginas.
 */
export const mdxComponents: MDXComponents = {
  // Markdown
  a: MdxLink,
  h2: H2,
  h3: H3,
  h4: H4,
  pre: CodeBlock,
  table: Table,
  img: ContentImage,
  ContentImage,

  // Callouts
  Note,
  Info,
  Tip,
  Warning,
  Check: CheckCallout,
  Danger,
  Callout: GenericCallout,

  // Layout
  Card,
  CardGroup,
  Columns: CardGroup,
  Frame,
  PanelMenu,
  PanelMenuItem,
  Steps,
  Step,
  Accordion,
  AccordionGroup,
  Expandable,
  Tabs,
  Tab,
  CodeGroup,

  // Referência
  ResponseField,
  ParamField,

  // Utilitários
  Icon,
  Latex,
  Tooltip,
};
