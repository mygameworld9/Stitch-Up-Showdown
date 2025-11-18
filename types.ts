export enum LimbType {
  MELEE = 'MELEE',
  RANGED = 'RANGED',
  SHIELD = 'SHIELD',
  MOVEMENT = 'MOVEMENT' // For legs
}

export enum LimbSlot {
  LEFT_ARM = 'LEFT_ARM',
  RIGHT_ARM = 'RIGHT_ARM',
  LEGS = 'LEGS'
}

export interface LimbStats {
  id: string;
  name: string;
  type: LimbType;
  slot: LimbSlot;
  damage: number;
  cooldown: number; // in frames
  range: number;
  durability: number;
  maxDurability: number;
  color: string;
  icon: string; // simplified visual representation
  description: string;
}

export interface Entity {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  color: string;
  isDead: boolean;
}

export interface Player extends Entity {
  hp: number;
  maxHp: number;
  facingRight: boolean;
  leftArm: LimbStats | null;
  rightArm: LimbStats | null;
  legs: LimbStats | null;
  leftCooldown: number;
  rightCooldown: number;
  invincibilityTimer: number;
  currency: number; // Buttons/Screws
}

export interface Enemy extends Entity {
  hp: number;
  maxHp: number;
  damage: number;
  type: 'WALKER' | 'FLYER' | 'TANK';
  attackTimer: number;
}

export interface Projectile extends Entity {
  damage: number;
  owner: 'PLAYER' | 'ENEMY';
  lifeTime: number;
}

export interface DroppedLimb extends Entity {
  stats: LimbStats;
  lifeTime: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
  text?: string; // Added for damage numbers
}

export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  SHOP = 'SHOP',
  GAME_OVER = 'GAME_OVER'
}