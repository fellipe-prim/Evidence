import { In, type DataSource } from 'typeorm';
import { Card } from '../cards/entities/card.entity';
import { Detective } from '../detectives/entities/detective.entity';

type DetectiveSeed = Pick<
  Detective,
  'slug' | 'name' | 'description' | 'color' | 'startPosX' | 'startPosY'
> & {
  startPlace: string;
};

export const DETECTIVES: DetectiveSeed[] = [
  {
    slug: 'carmesim',
    name: 'Detetive Carmesim',
    description: 'Sobretudo vermelho e lupa clássica',
    color: '#dc2626',
    startPlace: 'hotel',
    startPosX: 11,
    startPosY: 6,
  },
  {
    slug: 'ambar',
    name: 'Detetive Âmbar',
    description: 'Chapéu fedora e capa mostarda',
    color: '#d97706',
    startPlace: 'restaurante',
    startPosX: 2,
    startPosY: 6,
  },
  {
    slug: 'safira',
    name: 'Detetive Safira',
    description: 'Terno azul-marinho e caderno de pistas',
    color: '#2563eb',
    startPlace: 'prefeitura',
    startPosX: 20,
    startPosY: 9,
  },
  {
    slug: 'esmeralda',
    name: 'Detetive Esmeralda',
    description: 'Capa verde-escuro e lanterna',
    color: '#16a34a',
    startPlace: 'cemiterio',
    startPosX: 2,
    startPosY: 20,
  },
  {
    slug: 'violeta',
    name: 'Detetive Violeta',
    description: 'Estilo noir roxo com cachimbo',
    color: '#9333ea',
    startPlace: 'boate',
    startPosX: 24,
    startPosY: 20,
  },
  {
    slug: 'prata',
    name: 'Detetive Prata',
    description: 'Trench coat claro e óculos escuros',
    color: '#e4e4e7',
    startPlace: 'estacao',
    startPosX: 11,
    startPosY: 20,
  },
];

export async function seedDetectives(dataSource: DataSource): Promise<number> {
  const places = await dataSource
    .getRepository(Card)
    .findBy({ slug: In(DETECTIVES.map((detective) => detective.startPlace)) });
  const placeId = new Map(places.map((card) => [card.slug, card.id]));

  const rows = DETECTIVES.map(({ startPlace, ...detective }) => {
    const startPlaceCardId = placeId.get(startPlace);
    if (startPlaceCardId === undefined) {
      throw new Error(
        `Carta "${startPlace}" não encontrada: rode o seed das cartas antes.`,
      );
    }
    return { ...detective, startPlaceCardId };
  });

  await dataSource.getRepository(Detective).upsert(rows, ['slug']);
  return rows.length;
}
