/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import GameBoard from './components/GameBoard';
import DiceOverlay from './components/DiceOverlay';
import PropertyModal from './components/PropertyModal';
import { Player, GameState, OwnedProperty } from './types';
import { spaces, chanceCards, communityChestCards, GameCard } from './constants';
import CardModal from './components/CardModal';
import { sound } from './utils/sound';

const PLAYER_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

export default function App() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [ownedProperties, setOwnedProperties] = useState<OwnedProperty[]>([]);
  
  // State for dice rolling animation
  const [rollData, setRollData] = useState<{
    active: boolean;
    values: [number, number];
    player: Player | null;
  }>({
    active: false,
    values: [1, 1],
    player: null
  });

  // State for property modal
  const [activeProperty, setActiveProperty] = useState<{
    spaceIndex: number;
    player: Player;
  } | null>(null);

  // State for chance/chest/tax cards
  const [activeCard, setActiveCard] = useState<{
    type: 'chance' | 'chest' | 'tax';
    card: GameCard;
    player: Player;
  } | null>(null);

  const fetchState = async () => {
    try {
      const [playersRes, gameRes, propsRes] = await Promise.all([
        fetch('/api/players'),
        fetch('/api/game'),
        fetch('/api/properties')
      ]);
      setPlayers(await playersRes.json());
      setGameState(await gameRes.json());
      setOwnedProperties(await propsRes.json());
    } catch (error) {
      console.error("Failed to fetch game state:", error);
    }
  };

  useEffect(() => {
    fetchState();
    // In a real app, you might want to poll this or use WebSockets
    const interval = setInterval(fetchState, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleAddPlayer = async () => {
    const name = prompt("Enter player name:");
    if (!name) return;

    const color = PLAYER_COLORS[players.length % PLAYER_COLORS.length];
    
    try {
      sound.playBuy(); // Reuse buy sound for adding player
      await fetch('/api/players', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, color })
      });
      fetchState();
    } catch (error) {
      console.error("Failed to add player:", error);
    }
  };

  const handleRollDice = () => {
    if (players.length === 0) {
      alert("Add players first!");
      return;
    }
    
    // Prevent double clicks
    if (rollData.active || activeProperty || activeCard) return;

    // Determine whose turn it is
    let currentPlayerIndex = 0;
    if (gameState?.current_turn_player_id) {
      currentPlayerIndex = players.findIndex(p => p.id === gameState.current_turn_player_id);
      if (currentPlayerIndex === -1) currentPlayerIndex = 0;
    }
    
    const currentPlayer = players[currentPlayerIndex];
    
    // Generate final dice values
    const roll1 = Math.floor(Math.random() * 6) + 1;
    const roll2 = Math.floor(Math.random() * 6) + 1;
    
    // Start the animation overlay
    setRollData({
      active: true,
      values: [roll1, roll2],
      player: currentPlayer
    });
  };

  const advanceTurn = async (currentPlayerId: number) => {
    const currentPlayerIndex = players.findIndex(p => p.id === currentPlayerId);
    const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
    const nextPlayerId = players[nextPlayerIndex].id;

    try {
      await fetch('/api/game', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          current_turn_player_id: nextPlayerId,
          status: 'playing'
        })
      });
      fetchState();
    } catch (error) {
      console.error("Failed to advance turn:", error);
    }
  };

  const handleRollComplete = async () => {
    if (!rollData.player) return;

    const totalRoll = rollData.values[0] + rollData.values[1];
    let newPosition = rollData.player.position + totalRoll;
    let newScore = rollData.player.score;
    
    if (newPosition >= 40) {
      newPosition = newPosition % 40;
      newScore += 200; // Passed GO
    }

    const player = { ...rollData.player, position: newPosition, score: newScore };

    try {
      // Hide the overlay
      setRollData({ active: false, values: [1, 1], player: null });

      // Update player position and score
      await fetch(`/api/players/${player.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ position: newPosition, score: newScore })
      });

      await fetchState(); // Get latest state before checking property

      const space = spaces[newPosition];
      
      // If it's a property, railroad, or utility, show the modal
      if (['property', 'railroad', 'utility'].includes(space.type)) {
        const ownership = ownedProperties.find(op => op.space_index === newPosition);
        
        // Automatically pay rent if owned by someone else
        if (ownership && ownership.owner_id !== player.id) {
          sound.playRent();
          const rent = Math.floor((space.price || 0) * 0.2);
          await fetch('/api/properties/rent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              from_player_id: player.id,
              to_player_id: ownership.owner_id,
              amount: rent
            })
          });
          await fetchState();
        }

        setActiveProperty({ spaceIndex: newPosition, player });
      } else if (space.type === 'chance' || space.type === 'chest') {
        sound.playCard();
        const deck = space.type === 'chance' ? chanceCards : communityChestCards;
        const card = deck[Math.floor(Math.random() * deck.length)];
        
        let finalScore = newScore;
        let finalPos = newPosition;

        if (card.action === 'money' && card.amount) {
          finalScore += card.amount;
        } else if (card.action === 'move' && card.position !== undefined) {
          finalPos = card.position;
          if (finalPos === 0) {
            finalScore += 200; // Advance to GO
          }
        }

        await fetch(`/api/players/${player.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ score: finalScore, position: finalPos })
        });
        
        await fetchState();
        setActiveCard({ type: space.type, card, player });
      } else if (space.type === 'tax') {
        sound.playRent();
        const taxAmount = space.price || 0;
        await fetch(`/api/players/${player.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ score: newScore - taxAmount })
        });
        await fetchState();
        setActiveCard({ 
          type: 'tax', 
          card: { text: space.action || `Pay $${taxAmount}`, action: 'money', amount: -taxAmount }, 
          player 
        });
      } else {
        // Otherwise, just advance the turn
        advanceTurn(player.id);
      }
    } catch (error) {
      console.error("Failed to update game state:", error);
    }
  };

  const handleBuyProperty = async () => {
    if (!activeProperty) return;
    const { spaceIndex, player } = activeProperty;
    const space = spaces[spaceIndex];

    if (!space.price || player.score < space.price) return;

    try {
      sound.playBuy();
      await fetch('/api/properties/buy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          space_index: spaceIndex,
          player_id: player.id,
          price: space.price
        })
      });
      
      setActiveProperty(null);
      advanceTurn(player.id);
    } catch (error) {
      console.error("Failed to buy property:", error);
    }
  };

  const handleCloseModal = () => {
    if (!activeProperty) return;
    const playerId = activeProperty.player.id;
    setActiveProperty(null);
    advanceTurn(playerId);
  };

  const handleCloseCardModal = () => {
    if (!activeCard) return;
    const playerId = activeCard.player.id;
    setActiveCard(null);
    advanceTurn(playerId);
  };

  const handleReset = async () => {
    if (!confirm("Are you sure you want to reset the game?")) return;
    try {
      await fetch('/api/game/reset', { method: 'POST' });
      fetchState();
    } catch (error) {
      console.error("Failed to reset game:", error);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center p-8 font-sans">
      {rollData.active && rollData.player && (
        <DiceOverlay 
          finalValues={rollData.values} 
          playerName={rollData.player.name} 
          onComplete={handleRollComplete} 
        />
      )}

      {activeProperty && (
        <PropertyModal
          space={spaces[activeProperty.spaceIndex]}
          player={players.find(p => p.id === activeProperty.player.id) || activeProperty.player}
          owner={
            ownedProperties.find(op => op.space_index === activeProperty.spaceIndex)
              ? players.find(p => p.id === ownedProperties.find(op => op.space_index === activeProperty.spaceIndex)?.owner_id)
              : undefined
          }
          onBuy={handleBuyProperty}
          onClose={handleCloseModal}
        />
      )}

      {activeCard && (
        <CardModal
          type={activeCard.type}
          card={activeCard.card}
          onClose={handleCloseCardModal}
        />
      )}

      <header className="w-full max-w-[1400px] flex flex-col md:flex-row justify-between items-center mb-8 px-4 gap-4">
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-fuchsia-500 to-indigo-500 uppercase">
          Adult Board Game
        </h1>
        <div className="flex gap-4 flex-wrap justify-center">
          <button 
            onClick={handleAddPlayer}
            className="px-6 py-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl font-bold text-xl border border-zinc-800 transition-colors"
          >
            Add Player
          </button>
          <button 
            onClick={handleRollDice}
            disabled={rollData.active || !!activeProperty || !!activeCard}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xl shadow-lg shadow-indigo-500/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Roll Dice
          </button>
          <button 
            onClick={handleReset}
            className="px-6 py-3 bg-red-900/50 hover:bg-red-800/50 text-red-200 rounded-xl font-bold text-xl border border-red-900/50 transition-colors"
          >
            Reset
          </button>
        </div>
      </header>
      
      {/* Player Status Bar */}
      {players.length > 0 && (
        <div className="w-full max-w-[1400px] flex gap-4 mb-8 overflow-x-auto pb-4">
          {players.map(player => {
            const isCurrentTurn = gameState?.current_turn_player_id === player.id || 
                                 (gameState?.current_turn_player_id === null && players[0].id === player.id);
            return (
              <div 
                key={player.id} 
                className={`flex items-center gap-3 px-4 py-2 rounded-full border-2 transition-all ${
                  isCurrentTurn ? 'border-white scale-110 shadow-lg' : 'border-zinc-800 opacity-70'
                }`}
                style={{ backgroundColor: `${player.color}20` }}
              >
                <div 
                  className="w-6 h-6 rounded-full shadow-inner" 
                  style={{ backgroundColor: player.color }}
                />
                <div className="flex flex-col">
                  <span className="font-bold whitespace-nowrap leading-tight">{player.name}</span>
                  <span className="text-xs text-zinc-400 font-mono">${player.score}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <main className="w-full max-w-[1400px] flex-grow flex items-center justify-center">
        <GameBoard players={players} ownedProperties={ownedProperties} />
      </main>
    </div>
  );
}
