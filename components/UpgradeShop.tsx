import React from 'react';
import { GameState } from '../types';
import { ArrowRight, ShoppingBag, Shield, Zap, Heart } from 'lucide-react';

interface UpgradeShopProps {
  setGameState: (state: GameState) => void;
  currency: number;
}

const UpgradeShop: React.FC<UpgradeShopProps> = ({ setGameState, currency }) => {
  return (
    <div className="w-[800px] h-[600px] mx-auto bg-slate-800 rounded-lg text-white flex flex-col relative overflow-hidden border-4 border-slate-600 shadow-2xl">
      
      {/* Fixed Header */}
      <div className="flex justify-between items-center p-6 border-b border-slate-600 bg-slate-800 z-10 shadow-md shrink-0">
        <div>
            <h2 className="text-3xl font-bold text-yellow-400 flex items-center gap-2">
                <ShoppingBag /> Scrapyard Lobby
            </h2>
            <p className="text-slate-400 text-sm">Buy stickers to power up your core!</p>
        </div>
        <div className="bg-slate-900 px-6 py-3 rounded-full border border-yellow-500/50">
            <span className="text-yellow-400 font-bold text-xl">🔩 {currency} Buttons</span>
        </div>
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto p-6 bg-slate-800/50">
        <div className="grid grid-cols-3 gap-6">
            {/* Upgrade Cards */}
            <UpgradeCard 
                icon={<Heart className="text-red-500" />}
                title="Reinforced Stitching"
                desc="+10 Max HP"
                cost={50}
                currency={currency}
            />
            <UpgradeCard 
                icon={<Zap className="text-yellow-500" />}
                title="Greased Joints"
                desc="+5% Movement Speed"
                cost={75}
                currency={currency}
            />
            <UpgradeCard 
                icon={<Shield className="text-blue-500" />}
                title="Shiny Coating"
                desc="+1s Invincibility Time"
                cost={100}
                currency={currency}
            />
            <UpgradeCard 
                icon={<span className="text-2xl">🧤</span>}
                title="Better Glue"
                desc="Weapons have +20% Durability"
                cost={120}
                currency={currency}
            />
             <UpgradeCard 
                icon={<span className="text-2xl">🔋</span>}
                title="Overclock"
                desc="-10% Weapon Cooldowns"
                cost={200}
                currency={currency}
            />
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="p-6 border-t border-slate-600 bg-slate-800 shrink-0 flex justify-end z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        <button 
            onClick={() => setGameState(GameState.PLAYING)}
            className="bg-green-500 hover:bg-green-600 text-white text-2xl font-bold py-3 px-12 rounded-xl shadow-[0_5px_0_rgb(20,80,20)] active:translate-y-[5px] active:shadow-none transition-all flex items-center gap-4"
        >
            ENTER TOWER <ArrowRight size={32} />
        </button>
      </div>
    </div>
  );
};

const UpgradeCard = ({ icon, title, desc, cost, currency }: any) => (
    <div className={`bg-slate-700 p-4 rounded-xl border-2 ${currency >= cost ? 'border-slate-500 hover:border-yellow-400 cursor-pointer' : 'border-red-900/30 opacity-60 cursor-not-allowed'} transition-colors flex flex-col items-center text-center group h-full`}>
        <div className="bg-slate-800 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform shadow-inner">
            {icon}
        </div>
        <h3 className="font-bold text-base mb-1">{title}</h3>
        <p className="text-slate-400 text-xs mb-3 flex-grow">{desc}</p>
        <button className={`px-4 py-1.5 rounded-lg font-bold text-sm w-full ${currency >= cost ? 'bg-yellow-500 text-black hover:bg-yellow-400' : 'bg-slate-600 text-slate-400'}`}>
            {cost} 🔩
        </button>
    </div>
);

export default UpgradeShop;