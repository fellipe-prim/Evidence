import { config } from 'dotenv';
import { join } from 'node:path';
import { DataSource, type DataSourceOptions } from 'typeorm';

// O .env fica na raiz do monorepo; os comandos rodam a partir de backend/.
config({ path: ['.env', '../.env'], quiet: true });

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL não definida (veja o .env.example na raiz)');
}

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [join(__dirname, '**', 'entities', '*.entity.{ts,js}')],
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  synchronize: false,
};

/** Usado pelo CLI do TypeORM (migration:generate / run / revert). */
export default new DataSource(dataSourceOptions);
