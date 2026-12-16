import type { DataSource } from 'typeorm';
import { Card } from '../cards/entities/card.entity';
import { CardType } from '../cards/enums/card-type.enum';

type CardSeed = Pick<Card, 'slug' | 'name' | 'type' | 'color'>;

export const CARDS: CardSeed[] = [
  // Suspeitos
  { slug: 'medica', name: 'Médica', type: CardType.Suspect, color: '#7c3aed' },
  {
    slug: 'mordomo',
    name: 'Mordomo',
    type: CardType.Suspect,
    color: '#2563eb',
  },
  {
    slug: 'florista',
    name: 'Florista',
    type: CardType.Suspect,
    color: '#e5e7eb',
  },
  {
    slug: 'chef-de-cozinha',
    name: 'Chef de Cozinha',
    type: CardType.Suspect,
    color: '#f97316',
  },
  {
    slug: 'advogado',
    name: 'Advogado',
    type: CardType.Suspect,
    color: '#16a34a',
  },
  {
    slug: 'sargento',
    name: 'Sargento',
    type: CardType.Suspect,
    color: '#eab308',
  },
  {
    slug: 'dancarina',
    name: 'Dançarina',
    type: CardType.Suspect,
    color: '#dc2626',
  },
  {
    slug: 'coveiro',
    name: 'Coveiro',
    type: CardType.Suspect,
    color: '#78350f',
  },

  // Armas
  {
    slug: 'pe-de-cabra',
    name: 'Pé de Cabra',
    type: CardType.Weapon,
    color: null,
  },
  { slug: 'tesoura', name: 'Tesoura', type: CardType.Weapon, color: null },
  { slug: 'faca', name: 'Faca', type: CardType.Weapon, color: null },
  {
    slug: 'soco-ingles',
    name: 'Soco Inglês',
    type: CardType.Weapon,
    color: null,
  },
  { slug: 'veneno', name: 'Veneno', type: CardType.Weapon, color: null },
  { slug: 'pa', name: 'Pá', type: CardType.Weapon, color: null },
  {
    slug: 'espingarda',
    name: 'Espingarda',
    type: CardType.Weapon,
    color: null,
  },
  {
    slug: 'arma-quimica',
    name: 'Arma Química',
    type: CardType.Weapon,
    color: null,
  },

  // Locais
  {
    slug: 'restaurante',
    name: 'Restaurante',
    type: CardType.Place,
    color: null,
  },
  { slug: 'hotel', name: 'Hotel', type: CardType.Place, color: null },
  { slug: 'hospital', name: 'Hospital', type: CardType.Place, color: null },
  { slug: 'banco', name: 'Banco', type: CardType.Place, color: null },
  {
    slug: 'floricultura',
    name: 'Floricultura',
    type: CardType.Place,
    color: null,
  },
  { slug: 'prefeitura', name: 'Prefeitura', type: CardType.Place, color: null },
  { slug: 'mansao', name: 'Mansão', type: CardType.Place, color: null },
  { slug: 'cemiterio', name: 'Cemitério', type: CardType.Place, color: null },
  {
    slug: 'estacao',
    name: 'Estação de Trem',
    type: CardType.Place,
    color: null,
  },
  { slug: 'boate', name: 'Boate', type: CardType.Place, color: null },
  { slug: 'praca', name: 'Praça Central', type: CardType.Place, color: null },
];

export async function seedCards(dataSource: DataSource): Promise<number> {
  await dataSource.getRepository(Card).upsert(CARDS, ['slug']);
  return CARDS.length;
}
