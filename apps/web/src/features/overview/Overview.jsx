import { useEffect, useState } from 'react';

export function Overview({ filters, setFilters }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value !== ''));
    setError('');
    setData(null);
    fetch(`/api/overview?${query}`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error(); return response.json(); })
      .then((result) => {
        const lastPage = Math.max(1, Math.ceil(result.total / 20));
        if (result.page > lastPage) setFilters((current) => ({ ...current, page: lastPage }));
        else setData(result);
      })
      .catch((failure) => { if (failure.name !== 'AbortError') setError('Unable to load overview.'); });
    return () => controller.abort();
  }, [filters]);

  function changeFilter(event) {
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value, page: 1 }));
  }

  return (
    <section>
      <h2>Overview</h2>
      <label htmlFor="market">Market</label>{' '}
      <select id="market" name="market" value={filters.market} onChange={changeFilter}>
        <option value="">All markets</option><option value="DEMO-A">DEMO-A</option><option value="DEMO-B">DEMO-B</option>
      </select>{' '}
      <label htmlFor="member-filter">Member</label>{' '}
      <select id="member-filter" name="member" value={filters.member} onChange={changeFilter}>
        <option value="">All members</option><option value="anna">Anna</option><option value="max">Max</option>
      </select>{' '}
      <label htmlFor="overlap">Overlap</label>{' '}
      <select id="overlap" name="overlap" value={filters.overlap} onChange={changeFilter}>
        <option value="">All instruments</option><option value="shared">Shared</option><option value="single">One member only</option>
      </select>
      {error && <p role="alert">{error}</p>}
      {!data && !error && <p>Loading overview…</p>}
      {data && <>
        <p>{data.total} instruments</p>
        {data.total === 0 ? <p>No matching instruments.</p> : <table>
          <thead><tr><th>Symbol</th><th>Market</th><th>Members</th><th>Status</th></tr></thead>
          <tbody>{data.instruments.map((item) => <tr key={item.symbol}>
            <td>{item.symbol}</td><td>{item.market}</td><td>{item.followers.map((person) => person.name).join(', ')}</td>
            <td>{item.followers.length > 1 ? 'Shared' : ''}{item.isNew ? ' New' : ''}</td>
          </tr>)}</tbody>
        </table>}
        <p>Page {data.page} of {Math.max(1, Math.ceil(data.total / 20))}</p>
        <button type="button" disabled={filters.page <= 1} onClick={() => setFilters((current) => ({ ...current, page: current.page - 1 }))}>Previous</button>{' '}
        <button type="button" disabled={filters.page * 20 >= data.total} onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))}>Next</button>
      </>}
    </section>
  );
}
