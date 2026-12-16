import dataSource from '../data-source';
import { seedCards } from './cards.seed';

async function main() {
  await dataSource.initialize();
  try {
    const cards = await seedCards(dataSource);
    console.log(`Seed concluído: ${cards} cartas criadas/atualizadas.`);
  } finally {
    await dataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error('Falha no seed:', error);
  process.exit(1);
});
