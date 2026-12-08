import { useEffect, useState } from 'react';

export function Members() {
  const [members, setMembers] = useState([]);
  const [selected, setSelected] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/members', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data) => setMembers(data.members))
      .catch((failure) => { if (failure.name !== 'AbortError') setError('Unable to load members.'); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selected) {
      setDetail(null);
      setError('');
      return undefined;
    }
    const controller = new AbortController();
    setDetail(null);
    setError('');
    fetch(`/api/members/${encodeURIComponent(selected)}?page=${page}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(setDetail)
      .catch((failure) => { if (failure.name !== 'AbortError') setError('Unable to load watchlist.'); });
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
      if (response.ok) {
        setResult({ status: 'accepted' });
        setPage(1);
        setRevision((value) => value + 1);
      } else if (response.status === 400 && data.status === 'rejected' && Array.isArray(data.errors)) {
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
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>Members</h2>
      {error && <p role="alert">{error}</p>}
      <label htmlFor="member">Select member</label>{' '}
      <select id="member" value={selected} disabled={busy} onChange={(event) => { setSelected(event.target.value); setPage(1); setFile(null); setResult(null); }}>
        <option value="">Select a member</option>
        {members.map((member) => <option value={member.id} key={member.id}>{member.name}</option>)}
      </select>
      {selected && !detail && !error && <p>Loading watchlist…</p>}
      {detail && (
        <section aria-label={detail.member.name + ' watchlist'}>
          <h3>{detail.member.name}</h3>
          {detail.latestImport && <p>Latest import: {detail.latestImport.status} · {new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(detail.latestImport.timestamp))} New York time</p>}
          {detail.latestImport?.status === 'rejected' && !result && <ul>{detail.latestImport.errors.map((item, index) => <li key={index}>{item.line ? `Line ${item.line}: ` : ''}{item.reason}</li>)}</ul>}
          <form onSubmit={submitImport}>
            <label htmlFor="csv-file">CSV file</label>{' '}
            <input id="csv-file" type="file" accept=".csv,text/csv" disabled={busy} onChange={(event) => setFile(event.target.files[0] ?? null)} />
            <button type="submit" disabled={!file || busy}>{busy ? 'Importing…' : 'Import'}</button>
          </form>
          {result?.status === 'accepted' && <p role="status">Watchlist imported.</p>}
          {result?.status === 'unknown' && <p role="alert">The import result could not be confirmed. Check the refreshed watchlist and latest import before retrying.</p>}
          {result?.status === 'rejected' && <div role="alert"><p>Import rejected. The watchlist was not changed.</p><ul>{result.errors.map((item, index) => <li key={index}>{item.line ? `Line ${item.line}: ` : ''}{item.reason}</li>)}</ul></div>}
          {detail.total === 0 ? <p>No instruments yet.</p> : (
            <table>
              <thead><tr><th>Symbol</th><th>Market</th></tr></thead>
              <tbody>{detail.instruments.map((item) => <tr key={item.symbol}><td>{item.symbol}</td><td>{item.market}</td></tr>)}</tbody>
            </table>
          )}
          <p>Page {detail.page} of {Math.max(1, Math.ceil(detail.total / 20))}</p>
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>{' '}
          <button type="button" disabled={page * 20 >= detail.total} onClick={() => setPage(page + 1)}>Next</button>
        </section>
      )}
    </section>
  );
}
