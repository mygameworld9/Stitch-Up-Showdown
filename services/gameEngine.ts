import { 
  Player, Enemy, Projectile, DroppedLimb, Particle, 
  GameState, LimbType, LimbSlot, LimbStats 
} from '../types';
import { 
  GRAVITY, FRICTION, GROUND_Y, CANVAS_WIDTH, PLAYER_SIZE, 
  LOOT_TABLE 
} from '../constants';

// --- Input Handling ---
export const keys = {
  w: false, a: false, s: false, d: false,
  j: false, k: false,
  space: false, shift: false
};

export const initInputListeners = () => {
  const handleKeyDown = (e: KeyboardEvent) => {
    let key = e.key.toLowerCase();
    if (key === ' ') key = 'space'; // Map spacebar correctly
    if (key in keys) keys[key as keyof typeof keys] = true;
  };
  const handleKeyUp = (e: KeyboardEvent) => {
    let key = e.key.toLowerCase();
    if (key === ' ') key = 'space'; // Map spacebar correctly
    if (key in keys) keys[key as keyof typeof keys] = false;
  };

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);

  return () => {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
  };
};

// --- Helper Functions ---

const checkCollision = (r1: {x: number, y: number, width: number, height: number}, r2: {x: number, y: number, width: number, height: number}) => {
  return (
    r1.x < r2.x + r2.width &&
    r1.x + r1.width > r2.x &&
    r1.y < r2.y + r2.height &&
    r1.y + r1.height > r2.y
  );
};

const spawnLimb = (x: number, y: number): DroppedLimb => {
  const randomLimb = LOOT_TABLE[Math.floor(Math.random() * LOOT_TABLE.length)];
  return {
    id: Math.random().toString(),
    x, y,
    width: 32, height: 32,
    vx: (Math.random() - 0.5) * 10,
    vy: -10,
    color: randomLimb.color,
    isDead: false,
    stats: { ...randomLimb, id: Math.random().toString() }, // Unique instance
    lifeTime: 600 // 10 seconds
  };
};

const createParticle = (x: number, y: number, color: string): Particle => ({
  x, y,
  vx: (Math.random() - 0.5) * 10,
  vy: (Math.random() - 0.5) * 10,
  life: 30 + Math.random() * 20,
  color,
  size: Math.random() * 5 + 2
});

const createDamageText = (x: number, y: number, amount: string | number, color: string = '#fff'): Particle => ({
  x, y,
  vx: (Math.random() - 0.5) * 2,
  vy: -2 - Math.random() * 2,
  life: 40,
  color,
  size: 12,
  text: amount.toString()
});

// --- Combat Logic ---

const performAttack = (
  limb: LimbStats,
  player: Player,
  enemies: Enemy[],
  projectiles: Projectile[],
  particles: Particle[]
) => {
  // Reduce durability
  limb.durability -= 1;

  if (limb.type === LimbType.MELEE) {
    // Melee Hitbox
    const range = limb.range || 50;
    const hitboxX = player.facingRight ? player.x + player.width : player.x - range;
    const hitbox = {
      x: hitboxX,
      y: player.y,
      width: range,
      height: player.height
    };
    
    let hitAnything = false;
    enemies.forEach(enemy => {
      if (checkCollision(hitbox, enemy)) {
        hitAnything = true;
        enemy.hp -= limb.damage;
        enemy.vx = player.facingRight ? 10 : -10; // Knockback
        enemy.vy = -5;
        // Hit particles
        particles.push(createDamageText(enemy.x, enemy.y - 10, limb.damage, '#fbbf24'));
        for(let i=0; i<5; i++) particles.push(createParticle(enemy.x, enemy.y, '#fff'));
      }
    });

    // Whiff particle if missed
    if (!hitAnything) {
         particles.push(createParticle(hitbox.x + hitbox.width/2, hitbox.y + hitbox.height/2, '#ffffff55'));
    }

  } else if (limb.type === LimbType.RANGED) {
    // Spawn Projectile
    // Adjust spawn X so it doesn't spawn inside player if facing left
    const spawnX = player.facingRight 
      ? player.x + player.width + 5 
      : player.x - 20; 

    projectiles.push({
      id: Math.random().toString(),
      x: spawnX,
      y: player.y + player.height / 2 - 8, // Center vertically (-8 is half projectile height)
      width: 16, 
      height: 16,
      vx: player.facingRight ? 15 : -15,
      vy: 0,
      color: limb.color,
      damage: limb.damage,
      owner: 'PLAYER',
      isDead: false,
      lifeTime: 60
    });
  }
};

// --- Main Engine Update ---

export const updateGame = (
  player: Player,
  enemies: Enemy[],
  projectiles: Projectile[],
  droppedLimbs: DroppedLimb[],
  particles: Particle[],
  setGameState: (state: GameState) => void,
  addScore: (amount: number) => void,
  wave: number
) => {
  // --- Player Movement ---
  const speed = player.legs?.name.includes('Wheels') ? 1.5 : 1.0;
  const jumpPower = player.legs?.name.includes('Springs') ? -15 : -12;

  if (keys.a) {
    player.vx -= speed;
    player.facingRight = false;
  }
  if (keys.d) {
    player.vx += speed;
    player.facingRight = true;
  }
  if (keys.w && player.y + player.height >= GROUND_Y && player.vy >= 0) {
    player.vy = jumpPower;
  }

  // Physics
  player.vy += GRAVITY;
  player.vx *= FRICTION;
  player.x += player.vx;
  player.y += player.vy;

  // Bounds
  if (player.y + player.height > GROUND_Y) {
    player.y = GROUND_Y - player.height;
    player.vy = 0;
  }
  if (player.x < 0) player.x = 0;
  if (player.x + player.width > CANVAS_WIDTH) player.x = CANVAS_WIDTH - player.width;

  // --- Combat / Actions ---
  
  let activeShield: LimbStats | null = null;
  let shieldSlot: 'left' | 'right' | null = null;

  // 1. Check for Shield Activation (Hold to block)
  // We check this first because blocking overrides attacking with that hand
  if (keys.j && player.leftArm?.type === LimbType.SHIELD) {
      activeShield = player.leftArm;
      shieldSlot = 'left';
  } else if (keys.k && player.rightArm?.type === LimbType.SHIELD) {
      activeShield = player.rightArm;
      shieldSlot = 'right';
  }

  // 2. Left Arm Action (Attack if not shield)
  if (keys.j && player.leftArm && player.leftCooldown <= 0 && player.leftArm.type !== LimbType.SHIELD) {
    player.leftCooldown = player.leftArm.cooldown;
    performAttack(player.leftArm, player, enemies, projectiles, particles);
    if (player.leftArm.durability <= 0) player.leftArm = null;
  }

  // 3. Right Arm Action (Attack if not shield)
  if (keys.k && player.rightArm && player.rightCooldown <= 0 && player.rightArm.type !== LimbType.SHIELD) {
    player.rightCooldown = player.rightArm.cooldown;
    performAttack(player.rightArm, player, enemies, projectiles, particles);
    if (player.rightArm.durability <= 0) player.rightArm = null;
  }

  // Cooldown ticks
  if (player.leftCooldown > 0) player.leftCooldown--;
  if (player.rightCooldown > 0) player.rightCooldown--;
  if (player.invincibilityTimer > 0) player.invincibilityTimer--;

  // Loot Interaction (Space)
  if (keys.space) {
    // Find closest limb
    const closestLimb = droppedLimbs.find(l => 
      Math.abs((l.x + l.width/2) - (player.x + player.width/2)) < 60 && 
      Math.abs((l.y + l.height/2) - (player.y + player.height/2)) < 60
    );

    if (closestLimb) {
      // Swap logic
      const newStats = closestLimb.stats;
      // Auto-equip to appropriate slot
      if (newStats.slot === LimbSlot.LEFT_ARM) player.leftArm = newStats;
      else if (newStats.slot === LimbSlot.RIGHT_ARM) player.rightArm = newStats;
      else if (newStats.slot === LimbSlot.LEGS) player.legs = newStats;
      
      closestLimb.isDead = true;
      keys.space = false; // Prevent spam
    }
  }

  // --- Enemies Update ---
  enemies.forEach(enemy => {
    // Simple AI: Move to player
    // Calculate center distance
    const distToPlayer = (player.x + player.width/2) - (enemy.x + enemy.width/2);
    
    // Only stop if VERY close (prevents "invisible wall" feel), otherwise chase
    if (Math.abs(distToPlayer) > 10) {
        enemy.vx = distToPlayer > 0 ? 2 : -2;
    } else {
        enemy.vx = 0;
    }

    enemy.vy += GRAVITY;
    enemy.x += enemy.vx;
    enemy.y += enemy.vy;

    if (enemy.y + enemy.height > GROUND_Y) {
      enemy.y = GROUND_Y - enemy.height;
      enemy.vy = 0;
    }

    // Damage Player
    if (player.invincibilityTimer <= 0 && checkCollision(player, enemy)) {
      
      // Add recoil to enemy so they don't sit exactly on top of the player
      // If enemy is left of player, push left (-5). If right, push right (5).
      const recoilForce = 5;
      enemy.vx = (enemy.x + enemy.width/2) < (player.x + player.width/2) ? -recoilForce : recoilForce;

      if (activeShield) {
        // BLOCK LOGIC
        activeShield.durability -= enemy.damage;
        player.invincibilityTimer = 20; // Short invincible after block
        player.vx = enemy.x < player.x ? 15 : -15; // Large knockback from block
        
        particles.push(createDamageText(player.x, player.y - 20, "BLOCKED", '#60a5fa'));
        for(let i=0; i<5; i++) particles.push(createParticle(player.x, player.y, '#60a5fa'));

        // Break Shield check
        if (activeShield.durability <= 0) {
            particles.push(createDamageText(player.x, player.y - 40, "SHIELD BROKEN!", '#ef4444'));
            if (shieldSlot === 'left') player.leftArm = null;
            if (shieldSlot === 'right') player.rightArm = null;
        }

      } else {
        // TAKE DAMAGE
        player.hp -= enemy.damage;
        player.invincibilityTimer = 60;
        player.vy = -8;
        player.vx = enemy.x < player.x ? 10 : -10;
        // Blood/Oil particles
        particles.push(createDamageText(player.x, player.y - 20, `-${enemy.damage}`, '#ef4444'));
        for(let i=0; i<10; i++) particles.push(createParticle(player.x, player.y, '#ef4444'));
      }
    }

    if (enemy.hp <= 0) {
      enemy.isDead = true;
      addScore(10);
      droppedLimbs.push(spawnLimb(enemy.x, enemy.y));
      // Explosion particles
      for(let i=0; i<20; i++) particles.push(createParticle(enemy.x, enemy.y, enemy.color));
    }
  });

  // --- Projectiles Update ---
  projectiles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.lifeTime--;
    if (p.lifeTime <= 0) p.isDead = true;

    // Hit Enemies
    if (p.owner === 'PLAYER') {
      enemies.forEach(e => {
        if (!p.isDead && !e.isDead && checkCollision(p, e)) {
          e.hp -= p.damage;
          e.vx += p.vx > 0 ? 5 : -5; // Projectile impact
          p.isDead = true;
          particles.push(createDamageText(e.x, e.y - 10, p.damage, '#fbbf24'));
          for(let i=0; i<3; i++) particles.push(createParticle(p.x, p.y, '#fbbf24'));
        }
      });
    }
  });

  // --- Dropped Limbs Update ---
  droppedLimbs.forEach(l => {
    l.vy += GRAVITY;
    l.y += l.vy;
    if (l.y + l.height > GROUND_Y) {
      l.y = GROUND_Y - l.height;
      l.vy = 0;
    }
    l.lifeTime--;
    if (l.lifeTime <= 0) l.isDead = true;
  });

  // --- Particles Update ---
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    if (!p.text) {
        p.vy += 0.2; // Light gravity only for non-text
    }
    p.life--;
  });

  // Cleanup
  if (player.hp <= 0) {
    setGameState(GameState.GAME_OVER);
  }
};

// --- Spawning Waves ---
export const spawnWave = (wave: number): Enemy[] => {
  const count = 2 + Math.floor(wave * 1.5);
  const newEnemies: Enemy[] = [];
  for (let i = 0; i < count; i++) {
    newEnemies.push({
      id: Math.random().toString(),
      x: Math.random() > 0.5 ? -50 : CANVAS_WIDTH + 50,
      y: GROUND_Y - 100,
      width: 40,
      height: 40,
      vx: 0,
      vy: 0,
      hp: 30 + wave * 10,
      maxHp: 30 + wave * 10,
      damage: 10 + wave * 2,
      type: 'WALKER',
      color: wave % 2 === 0 ? '#818cf8' : '#ef4444',
      attackTimer: 0,
      isDead: false
    });
  }
  return newEnemies;
};