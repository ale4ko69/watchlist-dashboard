export function sessionMiddleware(store) {
  return (request, response, next) => {
    const match = /(?:^|;\s*)watchlist_session=([0-9a-f-]{36})(?:;|$)/i.exec(request.headers.cookie ?? '');
    const session = store.get(match?.[1]);
    response.setHeader('Cache-Control', 'no-store');
    response.append('Set-Cookie', `watchlist_session=${session.id}; Path=/; HttpOnly; SameSite=Lax${request.secure ? '; Secure' : ''}`);
    request.watchlistSession = session;
    next();
  };
}
