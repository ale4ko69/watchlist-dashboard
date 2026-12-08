import { randomUUID } from 'node:crypto';
import seedInstruments from './demo-instruments.json' with { type: 'json' };

const members = [{ id: 'anna', name: 'Anna' }, { id: 'max', name: 'Max' }];
const symbols = ['LUMA', 'NOVA', ...Array.from({ length: 53 }, (_, index) => index === 39 ? 'ORBI' : `DEMO${String(index + 1).padStart(2, '0')}`)];
const instruments = seedInstruments;

export function createSessionStore({ maxSessions = 500, idleMs = 3600000, now = Date.now } = {}) {
  const sessions = new Map();
  return {
    get(id) {
      const time = now();
      for (const [key, value] of sessions) {
        if (time - value.lastAccess >= idleMs) sessions.delete(key);
      }
      let session = sessions.get(id);
      if (!session) {
        if (sessions.size >= maxSessions) sessions.delete(sessions.keys().next().value);
        session = {
          id: randomUUID(),
          memberships: {
            anna: symbols.slice(0, 42),
            max: [...symbols.slice(1, 30), ...symbols.slice(42)],
          },
          imports: {},
        };
      } else {
        sessions.delete(id);
      }
      session.lastAccess = time;
      sessions.set(session.id, session);
      return session;
    },
    members,
    instruments,
  };
}
