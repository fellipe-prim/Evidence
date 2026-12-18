import { join } from 'node:path';
import { DataSource, type DataSourceOptions } from 'typeorm';
import { requireEnv } from './common/utils/env';

const databaseUrl = requireEnv('DATABASE_URL');
const useSsl =
  process.env.DATABASE_SSL === 'true' ||
  /[?&]sslmode=(require|verify-ca|verify-full)/i.test(databaseUrl);

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  url: databaseUrl,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
  entities: [join(__dirname, '**', 'entities', '*.entity.{ts,js}')],
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  synchronize: false,
};

/** Used by the TypeORM CLI (migration:generate / run / revert). */
export default new DataSource(dataSourceOptions);
