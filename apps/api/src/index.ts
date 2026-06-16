import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { APP_NAME } from '@mini-timesheets/shared';

const app = new Hono();

app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    app: APP_NAME,
  });
});

serve({
  fetch: app.fetch,
  port: 3001,
});

console.log('API running on http://localhost:3001');