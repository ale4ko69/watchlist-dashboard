import { useEffect, useState } from 'react';

export function Members() {
  const [members, setMembers] = useState([]);
  const [selected, setSelected] = useState('');
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');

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
  }, [selected, page]);

  return (
    <section>
      <h2>Members</h2>
      {error && <p role="alert">{error}</p>}
      <label htmlFor="member">Select member</label>{' '}
      <select id="member" value={selected} onChange={(event) => { setSelected(event.target.value); setPage(1); }}>
        <option value="">Select a member</option>
        {members.map((member) => <option value={member.id} key={member.id}>{member.name}</option>)}
      </select>
      {selected && !detail && !error && <p>Loading watchlist…</p>}
      {detail && (
        <section aria-label={detail.member.name + ' watchlist'}>
          <h3>{detail.member.name}</h3>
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
