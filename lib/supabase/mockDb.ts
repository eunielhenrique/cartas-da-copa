import fs from 'fs';
import path from 'path';
import { generateStaticStickers } from './staticStickers';

const DB_FILE = path.join(process.cwd(), 'mock_db.json');

interface MockUserSticker {
  sticker_id: number;
  status: 'have' | 'duplicate' | 'need' | 'unmarked';
  quantity: number;
}

interface MockProfile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string;
  city: string;
  neighborhood: string;
  lat: number;
  lng: number;
  geo_radius_km: number;
  bio: string;
}

interface MockDbSchema {
  user_stickers: Record<number, MockUserSticker>;
  profile: MockProfile;
}

const DEFAULT_PROFILE: MockProfile = {
  id: '99999999-9999-9999-9999-999999999999',
  username: 'eunielhenrique',
  display_name: 'Niel Henrique',
  avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=600&auto=format&fit=crop&q=80',
  city: 'Rio de Janeiro',
  neighborhood: 'Copacabana',
  lat: -22.9714,
  lng: -43.1824,
  geo_radius_km: 50,
  bio: 'Minhas figurinhas da Copa do Mundo 2026.'
};

function getDb(): MockDbSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading mock DB:', err);
  }

  // Default state if file doesn't exist
  const db: MockDbSchema = {
    user_stickers: {},
    profile: DEFAULT_PROFILE
  };
  saveDb(db);
  return db;
}

function saveDb(db: MockDbSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing mock DB:', err);
  }
}

export function getMockUserStickers(): MockUserSticker[] {
  const db = getDb();
  return Object.values(db.user_stickers);
}

export function saveMockUserSticker(stickerId: number, status: 'have' | 'duplicate' | 'need' | 'unmarked', quantity: number = 1): MockUserSticker {
  const db = getDb();
  const item: MockUserSticker = { sticker_id: stickerId, status, quantity };
  
  if (status === 'unmarked') {
    delete db.user_stickers[stickerId];
  } else {
    db.user_stickers[stickerId] = item;
  }
  
  saveDb(db);
  return item;
}

export function getMockProfile(): MockProfile {
  const db = getDb();
  return db.profile || DEFAULT_PROFILE;
}

export function saveMockProfile(updates: Partial<MockProfile>): MockProfile {
  const db = getDb();
  db.profile = {
    ...db.profile,
    ...updates
  };
  saveDb(db);
  return db.profile;
}

export interface MockUserConfig {
  id: string;
  name: string;
  dist: number;
  bearing: number;
  give: string;
  recv: string;
  score: number;
  avatar: string;
  giveArr: string[];
  recvArr: string[];
  neighborhood: string;
}

export const MOCK_CONFIGS: MockUserConfig[] = [
  { id: 'mock-user-1', name: 'Luciana Silva', dist: 2.4, bearing: 36, give: 'FWC 3, FWC 15, FWC 22, FWC 28, BRA 4', recv: 'FWC 7, FWC 12, ARG 10', score: 3, avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=600&auto=format&fit=crop&q=80', giveArr: ['FWC 3', 'FWC 15', 'FWC 22', 'FWC 28', 'BRA 4'], recvArr: ['FWC 7', 'FWC 12', 'ARG 10'], neighborhood: 'Copacabana' },
  { id: 'mock-user-2', name: 'Marcos Pires', dist: 5.8, bearing: 108, give: 'ARG 10, ARG 19, GER 8, FWC 5', recv: 'BRA 4, BRA 10, FWC 22', score: 2, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&auto=format&fit=crop&q=80', giveArr: ['ARG 10', 'ARG 19', 'GER 8', 'FWC 5'], recvArr: ['BRA 4', 'BRA 10', 'FWC 22'], neighborhood: 'Ipanema' },
  { id: 'mock-user-3', name: 'Ana Beatriz', dist: 11.5, bearing: 180, give: 'FWC 12, FWC 14, FRA 7, FRA 10', recv: 'FWC 3, GER 8, FWC 15', score: 4, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80', giveArr: ['FWC 12', 'FWC 14', 'FRA 7', 'FRA 10'], recvArr: ['FWC 3', 'GER 8', 'FWC 15'], neighborhood: 'Botafogo' },
  { id: 'mock-user-4', name: 'Thiago Santos', dist: 24.0, bearing: 252, give: 'BRA 10, BRA 11, ITA 9, ITA 10', recv: 'ARG 19, FWC 28', score: 1, avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80', giveArr: ['BRA 10', 'BRA 11', 'ITA 9', 'ITA 10'], recvArr: ['ARG 19', 'FWC 28'], neighborhood: 'Barra da Tijuca' },
  { id: 'mock-user-5', name: 'Camila Rocha', dist: 42.0, bearing: 324, give: 'FWC 7, FWC 8, ESP 6, ESP 9', recv: 'BRA 11, ITA 9', score: 2, avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80', giveArr: ['FWC 7', 'FWC 8', 'ESP 6', 'ESP 9'], recvArr: ['BRA 11', 'ITA 9'], neighborhood: 'Tijuca' },
  { id: 'mock-user-6', name: 'Rodrigo Souza', dist: 1.2, bearing: 15, give: 'FWC 1, FWC 2, BRA 2, BRA 15, ARG 5', recv: 'BRA 29, FWC 10, GER 20', score: 2, avatar: 'https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=600&auto=format&fit=crop&q=80', giveArr: ['FWC 1', 'FWC 2', 'BRA 2', 'BRA 15', 'ARG 5'], recvArr: ['BRA 29', 'FWC 10', 'GER 20'], neighborhood: 'Leme' },
  { id: 'mock-user-7', name: 'Fernanda Lima', dist: 3.5, bearing: 240, give: 'BRA 29, GER 29, POR 31, MEX 32', recv: 'FWC 1, BRA 2, BRA 30', score: 3, avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=80', giveArr: ['BRA 29', 'GER 29', 'POR 31', 'MEX 32'], recvArr: ['FWC 1', 'BRA 2', 'BRA 30'], neighborhood: 'Leblon' },
  { id: 'mock-user-8', name: 'Gabriel Costa', dist: 6.2, bearing: 75, give: 'FRA 12, FRA 22, ESP 30, FWC 29', recv: 'BRA 1, ARG 1, USA 1', score: 2, avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=600&auto=format&fit=crop&q=80', giveArr: ['FRA 12', 'FRA 22', 'ESP 30', 'FWC 29'], recvArr: ['BRA 1', 'ARG 1', 'USA 1'], neighborhood: 'Flamengo' },
  { id: 'mock-user-9', name: 'Mariana Neves', dist: 8.1, bearing: 145, give: 'POR 10, POR 11, ITA 29, ITA 30', recv: 'BRA 2, BRA 3, ARG 2', score: 3, avatar: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?w=600&auto=format&fit=crop&q=80', giveArr: ['POR 10', 'POR 11', 'ITA 29', 'ITA 30'], recvArr: ['BRA 2', 'BRA 3', 'ARG 2'], neighborhood: 'Jardim Botânico' },
  { id: 'mock-user-10', name: 'Felipe Alves', dist: 4.0, bearing: 195, give: 'FWC 30, BRA 32, ARG 32, CAN 1', recv: 'BRA 4, FWC 22, FWC 2', score: 4, avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&auto=format&fit=crop&q=80', giveArr: ['FWC 30', 'BRA 32', 'ARG 32', 'CAN 1'], recvArr: ['BRA 4', 'FWC 22', 'FWC 2'], neighborhood: 'Urca' },
  { id: 'mock-user-11', name: 'Juliana Dias', dist: 14.2, bearing: 220, give: 'USA 29, CAN 30, KOR 31, POR 30', recv: 'ARG 32, BRA 32, FWC 3', score: 2, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80', giveArr: ['USA 29', 'CAN 30', 'KOR 31', 'POR 30'], recvArr: ['ARG 32', 'BRA 32', 'FWC 3'], neighborhood: 'Gávea' },
  { id: 'mock-user-12', name: 'Lucas Ramos', dist: 9.7, bearing: 290, give: 'BRA 31, ARG 31, FRA 31, GER 31', recv: 'BRA 2, FWC 1, ESP 2', score: 3, avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&auto=format&fit=crop&q=80', giveArr: ['BRA 31', 'ARG 31', 'FRA 31', 'GER 31'], recvArr: ['BRA 2', 'FWC 1', 'ESP 2'], neighborhood: 'Centro' },
]
