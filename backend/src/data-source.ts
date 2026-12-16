import { join } from 'node:path';
import { DataSource, type DataSourceOptions } from 'typeorm';
import { requireEnv } from './common/utils/env';

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  url: requireEnv('DATABASE_URL'),
  entities: [join(__dirname, '**', 'entities', '*.entity.{ts,js}')],
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  synchronize: false,
};

/** Usado pelo CLI do TypeORM (migration:generate / run / revert). */
export default new DataSource(dataSourceOptions);
