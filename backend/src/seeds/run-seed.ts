import dataSource from '../data-source';
import { seedCards } from './cards.seed';
import { seedDetectives } from './detectives.seed';

async function main() {
  await dataSource.initialize();
  try {
    const cards = await seedCards(dataSource);
    const detectives = await seedDetectives(dataSource);
    console.log(
      `Seed concluído: ${cards} cartas e ${detectives} detetives criados/atualizados.`,
    );
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error('Falha no seed:', error);
  process.exit(1);
});
