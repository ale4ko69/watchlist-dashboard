export function recordRejectedImport(session, memberId, errors) {
  const result = { status: 'rejected', timestamp: new Date().toISOString(), errors };
  session.imports[memberId] = result;
  return result;
}

export function replaceWatchlist(session, memberId, symbols) {
  const before = new Set(Object.values(session.memberships).flat());
  const newSymbols = symbols.filter((symbol) => !before.has(symbol));
  const result = { status: 'accepted', timestamp: new Date().toISOString(), count: symbols.length };
  session.memberships[memberId] = symbols;
  session.imports[memberId] = result;
  session.latestSuccess = { ...result, newSymbols };
  return result;
}
