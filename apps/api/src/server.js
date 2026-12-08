import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { apiLogger } from './middleware/request-logging.js';

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535');
}

const webRoot = fileURLToPath(new URL('../../web/dist/', import.meta.url));
const trustProxy = process.env.TRUST_PROXY === '1' ? 1 : false;
const server = createApp({ webRoot, trustProxy }).listen(port, () => {
  apiLogger.info('API listening', { port });
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close());
}
