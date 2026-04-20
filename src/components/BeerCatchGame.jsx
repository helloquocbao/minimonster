import React, { useState, useEffect, useRef, useMemo } from 'react';

const LOGOS = [
  { src: '/logo_green.svg', points: 1 },
  { src: '/logo_inline.svg', points: 2 },
  { src: '/logo_outline.svg', points: 3 },
  { src: '/logo_red.svg', points: 4 }
];

export default function BeerCatchGame({ onBack, character, stage = 1, stageSuffix = '1' }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [beers, setBeers] = useState([]);
  const [gameOver, setGameOver] = useState(false);

  const playerXRef = useRef(50);
  const speedMultiplier = useRef(1);
  const playerRef = useRef(null);

  const updatePlayerX = (newX) => {
    let clamped = Math.max(0, Math.min(100, newX));
    playerXRef.current = clamped;
    if (playerRef.current) {
      playerRef.current.style.left = `${clamped}%`;
    }
  };

  useEffect(() => {
    if (!isPlaying) return;

    let spawnCounter = 0;
    // Increase difficulty over time
    speedMultiplier.current = 1;

    const interval = setInterval(() => {
      spawnCounter += 20;
      speedMultiplier.current += 0.0004; // gradually increase speed

      // Spawn new beer based on speed multiplier
      let shouldSpawn = false;
      const spawnRate = Math.max(400, 1000 - (speedMultiplier.current - 1) * 2000);
      if (spawnCounter > spawnRate) {
        shouldSpawn = true;
        spawnCounter = 0;
      }

      setBeers(prev => {
        let newScore = 0;
        let lostLives = 0;
        const currentX = playerXRef.current;

        const nextBeers = prev.map(b => ({ ...b, y: b.y + b.speed * speedMultiplier.current })).filter(b => {
          // Check collision (Basket is near the bottom)
          if (b.y > 80 && b.y < 95 && Math.abs(b.x - currentX) < 15) {
            newScore += b.points || 1;
            return false;
          }
          // Check miss
          if (b.y > 100) {
            lostLives++;
            return false;
          }
          return true;
        });

        if (shouldSpawn) {
          const randomLogo = LOGOS[Math.floor(Math.random() * LOGOS.length)];
          nextBeers.push({
            id: Date.now() + Math.random(),
            x: Math.random() * 80 + 10, // 10% to 90%
            y: -10,
            speed: 0.6 + Math.random() * 0.6, // Fall speed
            src: randomLogo.src,
            points: randomLogo.points
          });
        }

        if (newScore > 0) setScore(s => s + newScore);
        if (lostLives > 0) {
          // Mercy Rule: Max 1 life lost per frame even if multiple items drop
          setLives(l => {
            const nextL = l - 1;
            if (nextL <= 0) {
              setGameOver(true);
              setIsPlaying(false);
            }
            return Math.max(0, nextL);
          });
        }

        return nextBeers;
      });
    }, 20);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleTouchMove = (e) => {
    if (!isPlaying) return;
    const touch = e.touches[0];
    const rect = e.currentTarget.getBoundingClientRect();
    const xPos = ((touch.clientX - rect.left) / rect.width) * 100;
    updatePlayerX(xPos);
  };

  const handleMouseMove = (e) => {
    if (!isPlaying) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPos = ((e.clientX - rect.left) / rect.width) * 100;
    updatePlayerX(xPos);
  };

  const [randomVariant] = useState(() => Math.floor(Math.random() * 3) + 1);

  const gameStageInfo = useMemo(() => {
    let s = 1;
    if (score >= 100) s = 3;
    else if (score >= 35) s = 2;

    let suffix = s.toString();
    if (s === 3) {
      suffix = `3_${randomVariant}`;
    }
    return { s, suffix };
  }, [score, randomVariant]);

  return (
    <div className="flex flex-col items-center w-full animate-fade-in">
      <div className="w-full flex justify-between items-center mb-4 pr-6">
        <button onClick={onBack} className="text-sm text-primary flex items-center gap-1">
          <span className="material-symbols-outlined text-sm">arrow_back</span> Back
        </button>
        {(isPlaying || gameOver) && (
          <div className="flex gap-4 font-headline font-bold text-sm">
            <span className="text-green-500">Score: {score}</span>
            <span className="text-red-500">Lives: {'❤️'.repeat(Math.max(0, lives))}</span>
          </div>
        )}
      </div>

      <div className="text-center mb-4">
        <h4 className="font-headline font-bold text-xl text-on-surface flex justify-center items-center gap-3">
          MiniPay Catcher
          <span className="flex items-center gap-1.5 px-3 py-1 bg-surface-container-high rounded-full text-xs font-label uppercase tracking-wider text-on-surface-variant">
            <img src={`/${character}-stage-${stageSuffix}.png`} className="w-5 h-5 object-contain" alt="" />
            Stage {stage}
          </span>
        </h4>
        <p className="font-body text-xs text-on-surface-variant">Swipe or drag to catch</p>
      </div>

      <div
        className="relative w-full h-[320px] bg-gradient-to-b from-surface-container-low to-surface-container rounded-2xl overflow-hidden touch-none select-none border border-outline-variant/20 shadow-inner"
        onTouchMove={handleTouchMove}
        onMouseMove={handleMouseMove}
      >
        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/10 z-10">
            <button
              onClick={() => { setIsPlaying(true); setScore(0); setLives(3); setBeers([]); setGameOver(false); }}
              className="px-8 py-3 bg-primary text-on-primary rounded-full font-bold shadow-[0_8px_24px_rgba(136,0,222,0.4)] hover:scale-105 active:scale-95 transition-transform"
            >
              Start
            </button>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 z-10 backdrop-blur-sm animate-fade-in">
            <h2 className="text-3xl font-black text-red-400 mb-2 drop-shadow-md">Game Over!</h2>
            <p className="text-xl font-bold text-white mb-6 drop-shadow-md">Your score: <span className="text-green-400">{score}</span></p>
            <button
              onClick={() => { setIsPlaying(true); setScore(0); setLives(3); setBeers([]); setGameOver(false); }}
              className="px-8 py-3 bg-primary text-on-primary rounded-full font-bold shadow-[0_8px_24px_rgba(136,0,222,0.4)] hover:scale-105 active:scale-95 transition-transform"
            >
              Play Again
            </button>
          </div>
        )}

        {/* Falling Logos */}
        {beers.map(b => (
          <div
            key={b.id}
            className="absolute"
            style={{ left: `${b.x}%`, top: `${b.y}%`, transform: 'translate(-50%, -50%)', willChange: 'top' }}
          >
            <img src={b.src || "/minipay-logo.svg"} alt="Logo" className="w-10 h-10 object-contain" />
          </div>
        ))}

        {/* Player (Monster) */}
        <div
          ref={playerRef}
          className="absolute bottom-2 pointer-events-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.2)]"
          style={{ left: `${playerXRef.current}%`, transform: 'translateX(-50%)', willChange: 'left' }}
        >
          {character ? (
            <div className="relative flex flex-col items-center">
              <img
                src={`/${character}-stage-${gameStageInfo.suffix}.png`}
                className="w-20 h-20 object-contain animate-bounce-slow"
                alt="Player"
              />

            </div>
          ) : null}
          {/* Fallback box if image doesn't load immediately */}
          <div className={`w-16 h-8 bg-surface-container-highest rounded-full blur-md absolute bottom-0 -z-10 ${character ? 'opacity-50' : 'opacity-100'}`} />
          {!character && <div className="text-4xl text-center">🛒</div>}
        </div>
      </div>
    </div>
  );
}
