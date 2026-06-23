import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import { APP_NAME } from '@mini-timesheets/shared';
import { errorHandler } from './middleware/error-handler';
import employeesRouter from './routes/employees';
import timeEntriesRouter from './routes/time-entries';
import weeklyRouter from './routes/weekly-summary';

const app = new Hono();

app.use('*', cors());
app.onError(errorHandler);

app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    app: APP_NAME,
  });
});

app.route('/api/employees', employeesRouter);
app.route('/api/time-entries', timeEntriesRouter);
app.route('/api/weekly-summary', weeklyRouter);

serve({
  fetch: app.fetch,
  port: 3001,
});

console.log('API running on http://localhost:3001');
