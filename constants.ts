import { LimbSlot, LimbType, LimbStats } from './types';

export const GRAVITY = 0.6;
export const FRICTION = 0.85;
export const GROUND_Y = 500; // Floor level
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;
export const PLAYER_SIZE = 32;

// Initial Starting Limbs
export const STARTER_LEFT_ARM: LimbStats = {
  id: 'starter-claw',
  name: 'Basic Claw',
  type: LimbType.MELEE,
  slot: LimbSlot.LEFT_ARM,
  damage: 15,
  cooldown: 20,
  range: 50,
  durability: 100,
  maxDurability: 100,
  color: '#fbbf24', // Amber
  icon: '🖐️',
  description: 'A basic grabbing tool.'
};

export const STARTER_RIGHT_ARM: LimbStats = {
  id: 'starter-gun',
  name: 'Pea Shooter',
  type: LimbType.RANGED,
  slot: LimbSlot.RIGHT_ARM,
  damage: 8,
  cooldown: 25,
  range: 300,
  durability: 50,
  maxDurability: 50,
  color: '#60a5fa', // Blue
  icon: '🔫',
  description: 'Pews faintly.'
};

export const STARTER_LEGS: LimbStats = {
  id: 'starter-wheels',
  name: 'Training Wheels',
  type: LimbType.MOVEMENT,
  slot: LimbSlot.LEGS,
  damage: 0,
  cooldown: 0,
  range: 0,
  durability: 999,
  maxDurability: 999,
  color: '#9ca3af', // Gray
  icon: '⚙️',
  description: 'Standard issue mobility.'
};

// Possible Loot
export const LOOT_TABLE: LimbStats[] = [
  {
    id: 'chainsaw',
    name: 'Rusty Chainsaw',
    type: LimbType.MELEE,
    slot: LimbSlot.LEFT_ARM,
    damage: 25,
    cooldown: 40,
    range: 60,
    durability: 80,
    maxDurability: 80,
    color: '#dc2626', // Red
    icon: '🪚',
    description: 'High damage, slow swing.'
  },
  {
    id: 'shotgun',
    name: 'Confetti Cannon',
    type: LimbType.RANGED,
    slot: LimbSlot.RIGHT_ARM,
    damage: 30,
    cooldown: 60,
    range: 200,
    durability: 40,
    maxDurability: 40,
    color: '#f472b6', // Pink
    icon: '🎉',
    description: 'Blasts enemies with joy.'
  },
  {
    id: 'spring-legs',
    name: 'Bunny Springs',
    type: LimbType.MOVEMENT,
    slot: LimbSlot.LEGS,
    damage: 5,
    cooldown: 0,
    range: 0,
    durability: 100,
    maxDurability: 100,
    color: '#34d399', // Emerald
    icon: '🐇',
    description: 'Jump higher!'
  },
  {
    id: 'shield',
    name: 'Trash Lid',
    type: LimbType.SHIELD,
    slot: LimbSlot.LEFT_ARM,
    damage: 5,
    cooldown: 30,
    range: 30,
    durability: 150,
    maxDurability: 150,
    color: '#4b5563', // Gray
    icon: '🛡️',
    description: 'Blocks incoming damage.'
  }
];