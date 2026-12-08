import { Skeleton, Table } from '@heroui/react';
import { PAGE_SIZE } from '../pagination.js';

export function LoadingTable({ columns, label }) {
  return (
    <>
      <p className="loading" role="status">Loading instruments…</p>
      <Table>
        <Table.ScrollContainer aria-label={label + ' table scroll area'} aria-busy="true" role="region" tabIndex={0}>
          <Table.Content aria-label={label} aria-busy="true">
            <Table.Header>{columns.map((column, index) => <Table.Column key={column} isRowHeader={index === 0}>{column}</Table.Column>)}</Table.Header>
            <Table.Body>{Array.from({ length: PAGE_SIZE }, (_, row) => <Table.Row key={row} id={`loading-${row}`}>
              {columns.map((column, index) => <Table.Cell key={column}>
                <div aria-hidden="true" className={index === 0 ? 'flex flex-col gap-[7px]' : undefined}>
                  <Skeleton className="loading-skeleton" />
                  {index === 0 && <Skeleton className="loading-skeleton" />}
                </div>
              </Table.Cell>)}
            </Table.Row>)}</Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </>
  );
}
