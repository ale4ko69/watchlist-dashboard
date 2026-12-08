import { useEffect, useState } from 'react';
import { Button, Chip, Table, Typography } from '@heroui/react';
import { Grid01 } from '@untitledui/icons/Grid01';
import { FilterSelect } from '../../shared/components/FilterSelect.jsx';
import { TablePagination } from '../../shared/components/TablePagination.jsx';
import { PAGE_SIZE } from '../../shared/pagination.js';
import { LoadingTable } from '../../shared/components/LoadingTable.jsx';
import { InstrumentDetails, InstrumentDetailsButton, useInstrumentDetails } from '../../shared/components/InstrumentDetails.jsx';

export function Overview({ filters, setFilters }) {
  const [outcome, setOutcome] = useState(null);
  const [revision, setRevision] = useState(0);
  const { regionRef, openDetails, dialogProps } = useInstrumentDetails();
  const { page: requestedPage, ...criteria } = filters;
  const filterQuery = new URLSearchParams(Object.entries(criteria).filter(([, value]) => value !== '')).toString();
  const query = filterQuery ? `${filterQuery}&page=${requestedPage}` : `page=${requestedPage}`;
  const current = outcome?.query === query && outcome.revision === revision ? outcome : null;
  const data = current?.data;
  const loading = !current;
  const pagination = data ?? (loading && outcome?.filterQuery === filterQuery ? outcome.data : null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/overview?${query}`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error(); return response.json(); })
      .then((result) => {
        if (controller.signal.aborted) return;
        const lastPage = Math.max(1, Math.ceil(result.total / PAGE_SIZE));
        if (result.page > lastPage) setFilters((current) => ({ ...current, page: lastPage }));
        else setOutcome({ query, filterQuery, revision, data: result });
      })
      .catch(() => {
        if (!controller.signal.aborted) setOutcome({ query, revision, error: true });
      });
    return () => controller.abort();
  }, [query, filterQuery, revision, setFilters]);

  function changeFilter(name, value) {
    setRevision((value) => value + 1);
    setFilters((current) => ({ ...current, [name]: value, page: 1 }));
  }

  return (
    <section className="page">
      <Typography.Heading level={2} className="page-title"><Grid01 aria-hidden="true" />Dashboard</Typography.Heading>
      <Typography.Paragraph color="muted" className="page-subtitle">Compare instruments across your members’ watchlists.</Typography.Paragraph>
      <div className="filters">
        <FilterSelect label="Market" value={filters.market} onChange={(value) => changeFilter('market', value)} options={[{ value: '', label: 'All markets' }, { value: 'DEMO-A', label: 'DEMO-A' }, { value: 'DEMO-B', label: 'DEMO-B' }]} />
        <FilterSelect label="Member" value={filters.member} onChange={(value) => changeFilter('member', value)} options={[{ value: '', label: 'All members' }, { value: 'anna', label: 'Anna' }, { value: 'max', label: 'Max' }]} />
        <FilterSelect label="Overlap" value={filters.overlap} onChange={(value) => changeFilter('overlap', value)} options={[{ value: '', label: 'All instruments' }, { value: 'shared', label: 'Shared' }, { value: 'single', label: 'One member only' }]} />
      </div>
      <section ref={regionRef} className="panel table-panel" aria-label="Instruments panel" tabIndex={-1}>
      <div className="panel-heading"><Typography.Heading level={3}>Instruments</Typography.Heading>{pagination && <Chip color="accent" variant="soft" size="sm">{pagination.total} instruments</Chip>}<span className="demo-price-label">Demo prices</span></div>
      {current?.error && <div className="table-error"><p role="alert">Unable to load overview.</p><Button variant="secondary" onPress={() => setRevision((value) => value + 1)}>Retry</Button></div>}
      {loading && <LoadingTable columns={['Instrument', 'Market', 'Price (USD)', 'Target (USD)', 'Members', 'Status', 'Action']} label="Instruments loading" />}
      {data && (data.total === 0 ? <p>No matching instruments.</p> : <Table><Table.ScrollContainer aria-label="Instruments table scroll area" role="region" tabIndex={0}><Table.Content aria-label="Instruments">
          <Table.Header><Table.Column isRowHeader>Instrument</Table.Column><Table.Column>Market</Table.Column><Table.Column>Price (USD)</Table.Column><Table.Column>Target (USD)</Table.Column><Table.Column>Members</Table.Column><Table.Column>Status</Table.Column><Table.Column>Action</Table.Column></Table.Header>
          <Table.Body>{data.instruments.map((item) => <Table.Row key={item.symbol} id={item.symbol}>
            <Table.Cell><strong>{item.symbol}</strong><small>{item.name}</small></Table.Cell><Table.Cell><Chip color="accent" variant="soft" size="sm">{item.market}</Chip></Table.Cell>
            <Table.Cell>{item.simulated_price_usd == null ? 'Unavailable' : `$${item.simulated_price_usd}`}</Table.Cell><Table.Cell>{item.simulated_target_usd == null ? 'Unavailable' : `$${item.simulated_target_usd}`}</Table.Cell><Table.Cell>{item.followers.map((person) => person.name).join(', ')}</Table.Cell>
            <Table.Cell>{item.followers.length > 1 && <Chip color="accent" variant="soft" size="sm">Shared</Chip>}{item.isNew && <Chip color="success" variant="soft" size="sm">New</Chip>}</Table.Cell>
            <Table.Cell><InstrumentDetailsButton instrument={item} members={item.followers.map((person) => person.name).join(', ')} openDetails={openDetails} /></Table.Cell>
          </Table.Row>)}</Table.Body>
        </Table.Content></Table.ScrollContainer></Table>)}
      {pagination && (
        <TablePagination page={pagination.page} total={pagination.total} onChange={(page) => {
          if (page === requestedPage) return;
          setRevision((value) => value + 1);
          setFilters((current) => ({ ...current, page }));
        }} />
      )}
      </section>
      <InstrumentDetails {...dialogProps} />
    </section>
  );
}
