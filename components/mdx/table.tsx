import type { TableHTMLAttributes } from 'react';

/** Tabela com rolagem horizontal em telas pequenas. */
export function Table(props: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="table-wrapper my-6 overflow-x-auto">
      <table {...props} />
    </div>
  );
}
