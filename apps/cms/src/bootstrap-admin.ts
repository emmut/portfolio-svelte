import { getPayload } from 'payload';
import { adminBootstrapContext } from './admin-bootstrap-context';
import config from './payload.config';

const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;

if (!email || !password?.trim()) {
  throw new Error('Set BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD for the bootstrap command.');
}

const payload = await getPayload({ config });

try {
  const client = await payload.db.pool.connect();

  try {
    await client.query('BEGIN');
    // Serialize the first-user check across concurrent bootstrap commands.
    await client.query('SELECT pg_advisory_xact_lock(810735126, 1)');

    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      limit: 1,
      depth: 0,
    });

    if (existing.docs.length) {
      payload.logger.info('The requested administrator already exists.');
    } else {
      const { totalDocs } = await payload.count({ collection: 'users' });
      if (totalDocs > 0) {
        throw new Error('The CMS already has users. Create additional accounts from Payload admin.');
      }

      await payload.create({
        collection: 'users',
        data: { email, password },
        context: { [adminBootstrapContext]: true },
      });
      payload.logger.info('Created the first administrator.');
    }
  } finally {
    try {
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }
  }
} finally {
  await payload.destroy();
}
