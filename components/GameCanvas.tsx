import React, { useEffect, useRef, useState } from 'react';
import { 
  Player, Enemy, Projectile, DroppedLimb, Particle, GameState, LimbType 
} from '../types';
import { 
  CANVAS_WIDTH, CANVAS_HEIGHT, PLAYER_SIZE, 
  STARTER_LEFT_ARM, STARTER_RIGHT_ARM, STARTER_LEGS, GROUND_Y 
} from '../constants';
import { initInputListeners, updateGame, spawnWave, keys } from '../services/gameEngine';

interface GameCanvasProps {
  setGameState: (state: GameState) => void;
  setCurrency: React.Dispatch<React.SetStateAction<number>>;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ setGameState, setCurrency }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  
  // Mutable Game State (Refs for performance)
  const playerRef = useRef<Player>({
    id: 'player',
    x: CANVAS_WIDTH / 2,
    y: 200,
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    vx: 0,
    vy: 0,
    color: '#ec4899', // Core Sphere Pink
    hp: 100,
    maxHp: 100,
    facingRight: true,
    leftArm: STARTER_LEFT_ARM,
    rightArm: STARTER_RIGHT_ARM,
    legs: STARTER_LEGS,
    leftCooldown: 0,
    rightCooldown: 0,
    invincibilityTimer: 0,
    currency: 0,
    isDead: false
  });

  const enemiesRef = useRef<Enemy[]>([]);
  const projectilesRef = useRef<Projectile[]>([]);
  const droppedLimbsRef = useRef<DroppedLimb[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const waveRef = useRef(1);
  const waveTimerRef = useRef(0);

  // React state for HUD only (to avoid full re-renders on every frame)
  const [hudState, setHudState] = useState({
    hp: 100,
    maxHp: 100,
    wave: 1,
    leftArm: STARTER_LEFT_ARM,
    rightArm: STARTER_RIGHT_ARM,
    legs: STARTER_LEGS
  });

  useEffect(() => {
    const cleanupInput = initInputListeners();
    
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    
    // Initial Wave
    enemiesRef.current = spawnWave(waveRef.current);

    let frameCount = 0;

    const render = () => {
      if (!ctx || !canvas) return;
      frameCount++;

      // 1. Update Logic
      updateGame(
        playerRef.current,
        enemiesRef.current,
        projectilesRef.current,
        droppedLimbsRef.current,
        particlesRef.current,
        setGameState,
        (amt) => {
            playerRef.current.currency += amt;
            setCurrency(prev => prev + amt);
        },
        waveRef.current
      );

      // Clean up dead entities
      enemiesRef.current = enemiesRef.current.filter(e => !e.isDead);
      projectilesRef.current = projectilesRef.current.filter(p => !p.isDead);
      droppedLimbsRef.current = droppedLimbsRef.current.filter(l => !l.isDead);
      particlesRef.current = particlesRef.current.filter(p => p.life > 0);

      // Wave Management
      if (enemiesRef.current.length === 0) {
        waveTimerRef.current++;
        if (waveTimerRef.current > 120) { // 2 second delay
            waveRef.current++;
            enemiesRef.current = spawnWave(waveRef.current);
            waveTimerRef.current = 0;
        }
      }

      // Sync HUD (throttle this to every 10 frames to prevent React render thrashing)
      if (frameCount % 10 === 0) {
        setHudState({
          hp: playerRef.current.hp,
          maxHp: playerRef.current.maxHp,
          wave: waveRef.current,
          leftArm: playerRef.current.leftArm,
          rightArm: playerRef.current.rightArm,
          legs: playerRef.current.legs
        });
      }

      // 2. Draw
      // Clear
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw Floor
      ctx.fillStyle = '#374151';
      ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
      // Decorative floor pattern
      ctx.strokeStyle = '#4b5563';
      ctx.lineWidth = 2;
      for(let i=0; i<CANVAS_WIDTH; i+=50) {
          ctx.beginPath();
          ctx.moveTo(i, GROUND_Y);
          ctx.lineTo(i + 20, CANVAS_HEIGHT);
          ctx.stroke();
      }

      // Draw Loot
      droppedLimbsRef.current.forEach(l => {
        ctx.save();
        ctx.translate(l.x + l.width/2, l.y + l.height/2 + Math.sin(Date.now()/200)*5); // Float effect
        
        // Glow
        ctx.shadowColor = l.color;
        ctx.shadowBlur = 15;
        
        ctx.fillStyle = l.color;
        ctx.fillRect(-10, -10, 20, 20);
        
        // Icon text
        ctx.fillStyle = 'white';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(l.stats.icon, 0, 0);
        
        // Pick up hint
        const p = playerRef.current;
        const dist = Math.abs((l.x + l.width/2) - (p.x + p.width/2));
        const distY = Math.abs((l.y + l.height/2) - (p.y + p.height/2));
        
        if (dist < 60 && distY < 60) {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px Arial';
          ctx.fillText("SPACE", 0, -25);
          // Subtle triangle pointing down
          ctx.beginPath();
          ctx.moveTo(-5, -18);
          ctx.lineTo(5, -18);
          ctx.lineTo(0, -13);
          ctx.fill();
        }
        
        ctx.restore();
      });

      // Draw Enemies
      enemiesRef.current.forEach(e => {
        ctx.save();
        ctx.translate(e.x, e.y);
        
        // Body
        ctx.fillStyle = e.color;
        ctx.fillRect(0, 0, e.width, e.height);
        
        // Eyes (Cute but angry)
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(10, 10, 5, 0, Math.PI*2);
        ctx.arc(e.width-10, 10, 5, 0, Math.PI*2);
        ctx.fill();
        
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(10 + (Math.random()-0.5)*2, 10, 2, 0, Math.PI*2); // Jittery eyes
        ctx.arc(e.width-10 + (Math.random()-0.5)*2, 10, 2, 0, Math.PI*2);
        ctx.fill();

        // Health bar
        ctx.fillStyle = 'red';
        ctx.fillRect(0, -10, e.width, 4);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(0, -10, e.width * (e.hp/e.maxHp), 4);
        
        ctx.restore();
      });

      // --- DRAW PLAYER (NEW DESIGN) ---
      const p = playerRef.current;
      ctx.save();
      // Center context on player
      ctx.translate(p.x + p.width/2, p.y + p.height/2);
      
      // Directional flip
      if (!p.facingRight) ctx.scale(-1, 1);

      // Breathing Animation (Squash and Stretch)
      const breathe = Math.sin(frameCount * 0.1) * 0.05;
      ctx.scale(1 + breathe, 1 - breathe);

      // Invincibility flash
      if (p.invincibilityTimer > 0 && Math.floor(Date.now() / 50) % 2 === 0) {
        ctx.globalAlpha = 0.5;
      }

      // 1. Legs/Movement
      if (p.legs) {
          ctx.fillStyle = p.legs.color;
          if(p.legs.name.includes('Wheels')) {
             // Wheel Logic
             ctx.save();
             ctx.translate(0, p.height/2);
             // Rotate wheel based on velocity
             ctx.rotate(p.x * 0.1); 
             
             // Tire
             ctx.fillStyle = '#333';
             ctx.beginPath();
             ctx.arc(0, 0, 12, 0, Math.PI*2);
             ctx.fill();
             
             // Hubcap
             ctx.fillStyle = p.legs.color;
             ctx.beginPath();
             ctx.arc(0, 0, 6, 0, Math.PI*2);
             ctx.fill();
             
             // Spokes
             ctx.strokeStyle = '#eee';
             ctx.lineWidth = 2;
             ctx.beginPath();
             ctx.moveTo(-10, 0); ctx.lineTo(10, 0);
             ctx.moveTo(0, -10); ctx.lineTo(0, 10);
             ctx.stroke();
             
             ctx.restore();
          } else {
            // Standard Legs
            // Left Foot
            ctx.fillStyle = p.legs.color;
            ctx.beginPath();
            ctx.roundRect(-12, p.height/2 - 5, 10, 12, 4);
            ctx.fill();
            // Right Foot
            ctx.beginPath();
            ctx.roundRect(2, p.height/2 - 5, 10, 12, 4);
            ctx.fill();
          }
      }

      // 2. Back Arm (Left) - Drawn behind body
      if (p.leftArm) {
          ctx.fillStyle = p.leftArm.color;
          ctx.save();
          const isShield = p.leftArm.type === LimbType.SHIELD;
          
          // Pivot point for arm
          ctx.translate(-10, 5);
          // Swing logic
          const rotation = keys.j ? (isShield ? -0.2 : -0.8) : 0.2;
          ctx.rotate(rotation);
          
          if (isShield) {
              // Shield Visual
               ctx.fillStyle = '#475569'; // Handle
               ctx.fillRect(-2, 0, 4, 10);
          } else {
               // Standard Arm/Claw
               ctx.beginPath();
               ctx.roundRect(-5, 0, 10, 20, 5);
               ctx.fill();
          }
          ctx.restore();
      }

      // 3. Body (The Core Sphere) - 3D Effect
      // Shadow under body
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(0, p.height/2 - 2, p.width/2, 6, 0, 0, Math.PI*2);
      ctx.fill();

      // Main Sphere Gradient
      const bodyGrad = ctx.createRadialGradient(-5, -5, 2, 0, 0, p.width/2);
      bodyGrad.addColorStop(0, '#f9a8d4'); // Highlight (Light Pink)
      bodyGrad.addColorStop(1, '#db2777'); // Shadow (Dark Pink)
      
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(0, 0, p.width/2, 0, Math.PI*2);
      ctx.fill();

      // Stitch Texture (The "Stitch-Up" Theme)
      ctx.strokeStyle = '#831843'; // Darker pink line
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]); // Dashed line
      ctx.beginPath();
      ctx.moveTo(0, -p.height/2 + 5);
      ctx.quadraticCurveTo(5, 0, 0, p.height/2 - 5);
      ctx.stroke();
      ctx.setLineDash([]); // Reset dash

      // 4. Face (Cute/Moe Style)
      // Eyes Background (White)
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.ellipse(6, -2, 6, 8, 0, 0, Math.PI*2); // Front Eye
      ctx.ellipse(14, -2, 4, 7, 0, 0, Math.PI*2); // Side Eye (Perspective)
      ctx.fill();

      // Pupils
      ctx.fillStyle = '#1e1b4b'; // Dark Blue/Black
      ctx.beginPath();
      ctx.arc(7, -2, 3, 0, Math.PI*2);
      ctx.arc(14, -2, 2, 0, Math.PI*2);
      ctx.fill();

      // Eye Highlights (The "Soul")
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.arc(8, -5, 1.5, 0, Math.PI*2);
      ctx.arc(15, -4, 1, 0, Math.PI*2);
      ctx.fill();

      // Blush (Rosy Cheeks)
      ctx.fillStyle = 'rgba(255, 100, 100, 0.4)';
      ctx.beginPath();
      ctx.ellipse(7, 5, 4, 2, 0, 0, Math.PI*2);
      ctx.fill();

      // 5. Front Arm (Right)
      if (p.rightArm) {
          ctx.fillStyle = p.rightArm.color;
          ctx.save();
          ctx.translate(12, 5); // Shoulder socket position
          
          // Shoulder joint circle
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI*2);
          ctx.fill();

          const isShield = p.rightArm.type === LimbType.SHIELD;
          const rotation = keys.k ? (isShield ? -0.2 : -0.5) : 0.5;
          ctx.rotate(rotation);

          if (p.rightArm.type === LimbType.RANGED) {
             // Gun shape
             ctx.fillRect(0, -4, 20, 8); // Barrel
             ctx.fillStyle = '#333';
             ctx.fillRect(20, -4, 4, 8); // Muzzle
          } else if (isShield) {
             // Not visibly drawn as a held item, the shield effect is separate below
             ctx.fillStyle = '#475569';
             ctx.fillRect(0, -2, 10, 4); // Handle
          } else {
             // Melee Arm
             ctx.fillRect(0, -4, 18, 8);
             // Claw/Hand
             ctx.beginPath();
             ctx.arc(18, 0, 6, 0, Math.PI*2);
             ctx.fill();
          }
          ctx.restore();
      }
      
      // 6. Active Shield Effect (Overlay)
      if ( (keys.j && p.leftArm?.type === LimbType.SHIELD) || (keys.k && p.rightArm?.type === LimbType.SHIELD) ) {
          ctx.save();
          ctx.translate(10, 0); // Offset slightly forward
          
          // Shield Energy Field
          ctx.strokeStyle = '#60a5fa';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#60a5fa';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(0, 0, 25, -Math.PI/2, Math.PI/2); // Semicircle
          ctx.stroke();
          
          // Inner shine
          ctx.strokeStyle = 'rgba(96, 165, 250, 0.5)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(0, 0, 20, -Math.PI/2 + 0.5, Math.PI/2 - 0.5);
          ctx.stroke();
          
          ctx.restore();
      }

      ctx.restore(); // End Player Draw

      // Draw Projectiles
      projectilesRef.current.forEach(proj => {
          ctx.fillStyle = proj.color;
          ctx.beginPath();
          // Center visual on hitbox center
          ctx.arc(proj.x + proj.width/2, proj.y + proj.height/2, 6, 0, Math.PI*2); 
          ctx.fill();
      });

      // Draw Particles
      particlesRef.current.forEach(part => {
          if (part.text) {
              ctx.fillStyle = part.color;
              ctx.font = `bold 14px Arial`;
              ctx.globalAlpha = part.life / 40;
              ctx.fillText(part.text, part.x, part.y);
          } else {
              ctx.fillStyle = part.color;
              ctx.globalAlpha = part.life / 30;
              ctx.fillRect(part.x, part.y, part.size, part.size);
          }
          ctx.globalAlpha = 1.0;
      });

      requestRef.current = requestAnimationFrame(render);
    };

    requestRef.current = requestAnimationFrame(render);
    return () => {
      cleanupInput();
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [setGameState, setCurrency]); // Only re-run on mounting or big state changes

  return (
    <div className="relative w-[800px] h-[600px] mx-auto bg-gray-900 rounded-lg overflow-hidden shadow-2xl border-4 border-gray-700">
      <canvas 
        ref={canvasRef} 
        width={CANVAS_WIDTH} 
        height={CANVAS_HEIGHT} 
        className="game-canvas"
      />
      
      {/* HUD Overlay */}
      <div className="absolute top-4 left-4 flex flex-col gap-2 pointer-events-none select-none">
        {/* HP Bar */}
        <div className="w-64 h-6 bg-gray-800 rounded-full border-2 border-white overflow-hidden relative">
           <div 
             className="h-full bg-pink-500 transition-all duration-200" 
             style={{width: `${(hudState.hp / hudState.maxHp) * 100}%`}}
           />
           <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white shadow-black drop-shadow-md">
             CORE INTEGRITY: {Math.ceil(hudState.hp)}/{hudState.maxHp}
           </span>
        </div>

        {/* Wave Counter */}
        <div className="text-yellow-400 font-bold text-xl drop-shadow-md">
            WAVE {hudState.wave}
        </div>
      </div>

      {/* Equipment HUD */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-4 pointer-events-none select-none">
        <LimbSlotDisplay limb={hudState.leftArm} label="J: Left" />
        <LimbSlotDisplay limb={hudState.legs} label="Legs" />
        <LimbSlotDisplay limb={hudState.rightArm} label="K: Right" />
      </div>

      {/* Controls Hint */}
      <div className="absolute top-4 right-4 text-right text-white/70 text-xs pointer-events-none">
        <p>WASD to Move</p>
        <p>J / K to Attack</p>
        <p>SPACE to Swap Limb</p>
      </div>
    </div>
  );
};

const LimbSlotDisplay = ({ limb, label }: { limb: any, label: string }) => (
  <div className="flex flex-col items-center">
    <div className={`w-16 h-16 rounded-lg border-4 flex items-center justify-center text-3xl bg-gray-800 relative
        ${limb ? 'border-white' : 'border-gray-600 opacity-50'}
    `}>
      {limb ? limb.icon : '❌'}
      {/* Durability Bar */}
      {limb && (
          <div className="absolute bottom-0 left-0 w-full h-2 bg-gray-700">
              <div 
                className={`h-full transition-all ${limb.durability < 20 ? 'bg-red-500' : 'bg-blue-400'}`}
                style={{width: `${(limb.durability / limb.maxDurability)*100}%`}}
              ></div>
          </div>
      )}
    </div>
    <span className="text-xs font-bold mt-1 text-white bg-black/50 px-2 rounded">{label}</span>
    {limb && <span className="text-[10px] text-gray-300 max-w-[80px] text-center truncate">{limb.name}</span>}
  </div>
);

export default GameCanvas;