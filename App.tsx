import React, { useState } from 'react';
import { GameState } from './types';
import MainMenu from './components/MainMenu';
import GameCanvas from './components/GameCanvas';
import UpgradeShop from './components/UpgradeShop';
import { Skull } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [currency, setCurrency] = useState<number>(0);

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-800 via-gray-900 to-black">
      
      {gameState === GameState.MENU && (
        <MainMenu setGameState={setGameState} />
      )}

      {gameState === GameState.SHOP && (
        <UpgradeShop setGameState={setGameState} currency={currency} />
      )}

      {gameState === GameState.PLAYING && (
        <GameCanvas setGameState={setGameState} setCurrency={setCurrency} />
      )}

      {gameState === GameState.GAME_OVER && (
        <div className="w-[800px] h-[600px] mx-auto bg-black/90 rounded-lg flex flex-col items-center justify-center text-white relative border-4 border-red-900">
          <Skull size={96} className="text-red-500 mb-6 animate-pulse" />
          <h1 className="text-6xl font-black text-red-500 mb-4 tracking-tighter">CRITICAL FAILURE</h1>
          <p className="text-2xl mb-8 text-gray-400">Your core has been shattered.</p>
          
          <div className="flex gap-4">
             <button 
              onClick={() => setGameState(GameState.SHOP)}
              className="px-8 py-4 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-xl transition-all"
            >
              Return to Scrapyard
            </button>
            <button 
              onClick={() => setGameState(GameState.PLAYING)}
              className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-all shadow-[0_5px_0_rgb(100,0,0)] active:translate-y-[5px] active:shadow-none"
            >
              Try Again
            </button>
          </div>
        </div>
      )}
      
    </div>
  );
};

export default App;