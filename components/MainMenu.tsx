import React from 'react';
import { GameState } from '../types';
import { Scissors, Play, Settings, Info } from 'lucide-react';

interface MainMenuProps {
  setGameState: (state: GameState) => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ setGameState }) => {
  return (
    <div className="w-[800px] h-[600px] mx-auto bg-gradient-to-b from-pink-600 to-purple-900 rounded-lg flex flex-col items-center justify-center text-white relative overflow-hidden shadow-2xl">
      {/* Background Patterns */}
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute top-10 left-10 text-9xl animate-bounce">🧸</div>
          <div className="absolute bottom-20 right-10 text-9xl animate-pulse">⚙️</div>
          <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-yellow-400 rounded-full blur-3xl"></div>
      </div>

      <div className="z-10 text-center space-y-8">
        <div className="flex flex-col items-center animate-bounce-slow">
            <Scissors size={64} className="text-yellow-300 mb-4" />
            <h1 className="text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-white to-cyan-300 drop-shadow-lg">
            Stitch-Up<br/>Showdown
            </h1>
            <h2 className="text-2xl font-bold mt-2 text-pink-200 tracking-widest">萌物拼拼乐</h2>
        </div>

        <div className="flex flex-col gap-4 w-64">
          <button 
            onClick={() => setGameState(GameState.SHOP)}
            className="group relative px-8 py-4 bg-white text-pink-600 font-bold rounded-xl shadow-[0_5px_0_rgb(200,200,200)] active:shadow-none active:translate-y-[5px] transition-all flex items-center justify-center gap-2 hover:bg-gray-50"
          >
            <Play className="w-6 h-6 group-hover:scale-110 transition-transform" />
            START GAME
          </button>
          
          <button 
            className="px-8 py-3 bg-black/30 text-white font-bold rounded-xl border-2 border-white/20 hover:bg-black/50 transition-all flex items-center justify-center gap-2"
          >
            <Settings className="w-5 h-5" />
            OPTIONS
          </button>
          
          <button 
            className="px-8 py-3 bg-black/30 text-white font-bold rounded-xl border-2 border-white/20 hover:bg-black/50 transition-all flex items-center justify-center gap-2"
          >
            <Info className="w-5 h-5" />
            CREDITS
          </button>
        </div>
      </div>
      
      <div className="absolute bottom-4 text-white/50 text-sm">
        WASD to Move • J/K to Attack • Space to Swap
      </div>
    </div>
  );
};

export default MainMenu;