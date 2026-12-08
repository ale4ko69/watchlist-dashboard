import { useEffect, useRef, useState } from 'react';
import { Button, Table, Typography } from '@heroui/react';
import { Users01 } from '@untitledui/icons/Users01';
import { FilterSelect } from '../../shared/components/FilterSelect.jsx';
import { CsvIcon } from '../../shared/components/CsvIcon.jsx';
import { TablePagination } from '../../shared/components/TablePagination.jsx';
import { LoadingTable } from '../../shared/components/LoadingTable.jsx';
import { InstrumentDetails, InstrumentDetailsButton, useInstrumentDetails } from '../../shared/components/InstrumentDetails.jsx';

export function Members() {
  const fileInputRef = useRef(null);
  const [members, setMembers] = useState([]);
  const [selected, setSelected] = useState('');
  const [page, setPage] = useState(1);
  const [memberListError, setMemberListError] = useState(false);
  const [listRevision, setListRevision] = useState(0);
  const [outcome, setOutcome] = useState(null);
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const { regionRef, openDetails, dialogProps } = useInstrumentDetails();
  const current = outcome?.selected === selected && outcome.page === page && outcome.revision === revision ? outcome : null;
  const detail = current?.detail;
  const loading = Boolean(selected && !current);
  const pagination = detail ?? (loading && outcome?.selected === selected && outcome.page !== page ? outcome.detail : null);
  const memberName = pagination?.member.name ?? members.find((member) => member.id === selected)?.name;

  useEffect(() => {
    const controller = new AbortController();
    setMemberListError(false);
    fetch('/api/members', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data) => { if (!controller.signal.aborted) setMembers(data.members); })
      .catch(() => { if (!controller.signal.aborted) setMemberListError(true); });
    return () => controller.abort();
  }, [listRevision]);

  useEffect(() => {
    if (!selected) return undefined;
    const controller = new AbortController();
    fetch(`/api/members/${encodeURIComponent(selected)}?page=${page}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data) => {
        if (!controller.signal.aborted) setOutcome({ selected, page, revision, detail: data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setOutcome({ selected, page, revision, error: true });
      });
    return () => controller.abort();
  }, [selected, page, revision]);

  async function submitImport(event) {
    event.preventDefault();
    if (!file || !selected) return;
    setBusy(true);
    setResult(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const response = await fetch(`/api/members/${encodeURIComponent(selected)}/imports`, { method: 'POST', body: form });
      const data = await response.json();
      if (response.ok && data?.status === 'accepted') {
        setResult({ status: 'accepted' });
        setPage(1);
        setRevision((value) => value + 1);
      } else if (response.status === 400 && data?.status === 'rejected' && Array.isArray(data.errors)) {
        setResult({ status: 'rejected', errors: data.errors ?? [{ reason: 'Unable to import file.' }] });
        setRevision((value) => value + 1);
      } else {
        setResult({ status: 'unknown' });
        setRevision((value) => value + 1);
      }
    } catch {
      setResult({ status: 'unknown' });
      setRevision((value) => value + 1);
    } finally {
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setBusy(false);
    }
  }

  return (
    <section className="page members-page">
      <Typography.Heading level={2} className="page-title"><Users01 aria-hidden="true" />Members</Typography.Heading>
      {memberListError && <div className="table-error"><p role="alert">Unable to load members.</p><Button variant="secondary" onPress={() => setListRevision((value) => value + 1)}>Retry</Button></div>}
      <div className="member-layout">
      <div className="member-left">
      <FilterSelect label="Select member" value={selected} disabled={busy} onChange={(value) => { setSelected(value); setRevision((current) => current + 1); setPage(1); setFile(null); setResult(null); }} options={[{ value: '', label: 'Select a member' }, ...members.map((member) => ({ value: member.id, label: member.name }))]} />
      {pagination && <div className="panel member-summary"><p>Member summary</p><h3>{pagination.member.name}</h3><strong>{pagination.total}</strong><p>Instruments in watchlist</p></div>}
      </div>
      {selected && <form className="panel import-panel" onSubmit={submitImport}>
        <h3>Import watchlist from CSV</h3>
        <p>Upload a CSV file to update {memberName ?? 'the member'}’s watchlist.</p>
        <label className="drop-zone" htmlFor="csv-file" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); if (!busy) setFile(event.dataTransfer.files[0] ?? null); }}>
          <CsvIcon /><strong>{file ? file.name : 'Drag and drop your CSV here'}</strong><span className="choose-file">Choose file</span>
        </label>
        <input ref={fileInputRef} className="file-input" id="csv-file" type="file" aria-label="CSV file" accept=".csv,text/csv" disabled={busy} onChange={(event) => setFile(event.target.files[0] ?? null)} />
        <div className="import-actions"><span>Invalid files leave the previous watchlist intact.</span><Button type="submit" isDisabled={!file || busy}>{busy ? 'Importing…' : 'Import'}</Button></div>
        {result?.status === 'accepted' && <p role="status">Watchlist imported.</p>}
        {result?.status === 'unknown' && <p role="alert">The import result could not be confirmed. Check the refreshed watchlist and latest import before retrying.</p>}
        {result?.status === 'rejected' && <div role="alert"><p>Import rejected. The watchlist was not changed.</p><ul>{result.errors.map((item, index) => <li key={index}>{item.line ? `Line ${item.line}: ` : ''}{item.reason}</li>)}</ul></div>}
      </form>}
      </div>
      {selected && (
        <section ref={regionRef} className="panel table-panel" tabIndex={-1} aria-label={memberName ? memberName + ' watchlist' : 'Member watchlist'}>
          <h3>{memberName ? memberName + '’s watchlist' : 'Member watchlist'}</h3>
          <p className="demo-price-label">Demo prices</p>
          {detail?.latestImport && <p>Latest import: {detail.latestImport.status} · {new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(detail.latestImport.timestamp))} New York time</p>}
          {detail?.latestImport?.status === 'rejected' && !result && <ul>{detail.latestImport.errors.map((item, index) => <li key={index}>{item.line ? `Line ${item.line}: ` : ''}{item.reason}</li>)}</ul>}
          {loading && <LoadingTable columns={['Instrument', 'Market', 'Price (USD)', 'Target (USD)', 'Action']} label="Watchlist loading" />}
          {current?.error && <div className="table-error"><p role="alert">Unable to load watchlist.</p><Button variant="secondary" onPress={() => setRevision((value) => value + 1)}>Retry</Button></div>}
          {detail && (detail.total === 0 ? <p>No instruments yet.</p> : (
            <Table><Table.ScrollContainer aria-label="Watchlist table scroll area" role="region" tabIndex={0}><Table.Content aria-label={detail.member.name + ' instruments'}>
              <Table.Header><Table.Column isRowHeader>Instrument</Table.Column><Table.Column>Market</Table.Column><Table.Column>Price (USD)</Table.Column><Table.Column>Target (USD)</Table.Column><Table.Column>Action</Table.Column></Table.Header>
              <Table.Body>{detail.instruments.map((item) => <Table.Row key={item.symbol} id={item.symbol}>
                <Table.Cell><strong>{item.symbol}</strong><small>{item.name}</small></Table.Cell><Table.Cell>{item.market}</Table.Cell><Table.Cell>{item.simulated_price_usd == null ? 'Unavailable' : `$${item.simulated_price_usd}`}</Table.Cell><Table.Cell>{item.simulated_target_usd == null ? 'Unavailable' : `$${item.simulated_target_usd}`}</Table.Cell>
                <Table.Cell><InstrumentDetailsButton instrument={item} members={detail.member.name} openDetails={openDetails} /></Table.Cell>
              </Table.Row>)}</Table.Body>
            </Table.Content></Table.ScrollContainer></Table>
          ))}
          {pagination && <TablePagination page={pagination.page} total={pagination.total} onChange={(nextPage) => {
            if (nextPage === page) return;
            setRevision((value) => value + 1);
            setPage(nextPage);
          }} />}
        </section>
      )}
      <InstrumentDetails {...dialogProps} />
    </section>
  );
}
