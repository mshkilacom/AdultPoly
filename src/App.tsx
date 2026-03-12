/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import GameBoard from './components/GameBoard';
import DiceOverlay from './components/DiceOverlay';
import PropertyModal from './components/PropertyModal';
import { Player, GameState, OwnedProperty } from './types';
import { spaces, chanceCards, communityChestCards, GameCard } from './constants';
import CardModal from './components/CardModal';
import AddPlayerModal from './components/AddPlayerModal';
import BettingModal from './components/BettingModal';
import JailModal from './components/JailModal';
import GoldenTicketModal from './components/GoldenTicketModal';
import SaveGameModal from './components/SaveGameModal';
import { sound } from './utils/sound';

const PLAYER_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

export interface Bet {
  playerId: number;
  type: string;
  amount: number;
}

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

  // State for jail modal
  const [activeJailPlayer, setActiveJailPlayer] = useState<Player | null>(null);

  // State for golden ticket modal
  const [activeGoldenTicketPlayer, setActiveGoldenTicketPlayer] = useState<Player | null>(null);

  // State for adding player
  const [isAddingPlayer, setIsAddingPlayer] = useState(false);

  // State for saving game
  const [isSavingGame, setIsSavingGame] = useState(false);

  // State for token movement animation
  const [isMoving, setIsMoving] = useState(false);
  const pendingActionRef = useRef<(() => void) | null>(null);

  // State for betting
  const [pendingBets, setPendingBets] = useState<Bet[]>([]);
  const [bettingPlayer, setBettingPlayer] = useState<Player | null>(null);
  const [betResults, setBetResults] = useState<{ player: Player, amount: number, won: boolean, type: string }[] | null>(null);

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

  const handleAddPlayer = async (name: string, avatar: string) => {
    const color = PLAYER_COLORS[players.length % PLAYER_COLORS.length];
    
    try {
      sound.playBuy(); // Reuse buy sound for adding player
      await fetch('/api/players', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, color, avatar })
      });
      setIsAddingPlayer(false);
      fetchState();
    } catch (error) {
      console.error("Failed to add player:", error);
    }
  };

  const handleRollDice = (player: Player) => {
    if (players.length === 0) {
      alert("Add players first!");
      return;
    }
    
    // Prevent double clicks
    if (rollData.active || activeProperty || activeCard) return;

    // Generate final dice values
    const roll1 = Math.floor(Math.random() * 6) + 1;
    const roll2 = Math.floor(Math.random() * 6) + 1;
    
    // Start the animation overlay
    setRollData({
      active: true,
      values: [roll1, roll2],
      player: player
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

  const handlePlaceBet = async (type: string, amount: number) => {
    if (!bettingPlayer) return;
    try {
      sound.playBet();
      await fetch(`/api/players/${bettingPlayer.id}/score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: -amount })
      });
      setPendingBets([...pendingBets, { playerId: bettingPlayer.id, type, amount }]);
      setBettingPlayer(null);
      fetchState();
    } catch (error) {
      console.error("Failed to place bet:", error);
    }
  };

  const handleRollComplete = async () => {
    if (!rollData.player) return;

    const totalRoll = rollData.values[0] + rollData.values[1];
    const isDouble = rollData.values[0] === rollData.values[1];
    let newPosition = rollData.player.position + totalRoll;
    let newScore = rollData.player.score;
    let inJail = 0;
    
    if (newPosition >= 40) {
      newPosition = newPosition % 40;
      newScore += 200; // Passed GO
    }

    if (newPosition === 30) {
      newPosition = 10;
      inJail = 1;
    }

    // Evaluate bets
    const results: { player: Player, amount: number, won: boolean, type: string }[] = [];
    const winnings: { [playerId: number]: number } = {};
    
    pendingBets.forEach(bet => {
      let won = false;
      let payout = 0;
      if (bet.type === 'over7' && totalRoll > 7) { won = true; payout = bet.amount * 2; }
      if (bet.type === 'under7' && totalRoll < 7) { won = true; payout = bet.amount * 2; }
      if (bet.type === 'exactly7' && totalRoll === 7) { won = true; payout = bet.amount * 5; }
      if (bet.type === 'doubles' && isDouble) { won = true; payout = bet.amount * 6; }
      
      const p = players.find(p => p.id === bet.playerId);
      if (p) {
        results.push({ player: p, amount: won ? payout - bet.amount : bet.amount, won, type: bet.type });
      }

      if (won) {
        winnings[bet.playerId] = (winnings[bet.playerId] || 0) + payout;
      }
    });

    if (results.length > 0) {
      setBetResults(results);
      setPendingBets([]);
    }

    // Apply winnings to rolling player if they won
    if (winnings[rollData.player.id]) {
      newScore += winnings[rollData.player.id];
      delete winnings[rollData.player.id];
    }

    const player = { ...rollData.player, position: newPosition, score: newScore, in_jail: inJail };

    try {
      // Hide the overlay
      setRollData({ active: false, values: [1, 1], player: null });

      // Update player position and score
      await fetch(`/api/players/${player.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ position: newPosition, score: newScore, in_jail: inJail })
      });

      // Update other players who won bets
      for (const [playerId, amount] of Object.entries(winnings)) {
        await fetch(`/api/players/${playerId}/score`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount })
        });
      }

      await fetchState(); // Get latest state before checking property

      setIsMoving(true);

      pendingActionRef.current = async () => {
        setIsMoving(false);
        const space = spaces[newPosition];
        
        if (inJail) {
          sound.playLose();
          setActiveCard({ 
            type: 'tax', 
            card: { text: "GO TO JAIL! Do not pass GO, do not collect $200.", action: 'move' }, 
            player 
          });
          return;
        }

        // If it's a property, railroad, or utility, show the modal
        if (['property', 'railroad', 'utility'].includes(space.type)) {
          const ownership = ownedProperties.find(op => op.space_index === newPosition);
          
          if (space.name.toLowerCase().includes('strip tease') || space.name.toLowerCase().includes('striptease')) {
            sound.playStriptease();
          }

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
      };
    } catch (error) {
      console.error("Failed to update game state:", error);
      setIsMoving(false);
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

  const handleDrawCard = async () => {
    if (!activeProperty) return;
    const { player } = activeProperty;
    
    sound.playCard();
    // Always pick from chance cards (sensual) when landing on opponent's property
    const deck = chanceCards;
    const card = deck[Math.floor(Math.random() * deck.length)];
    
    let finalScore = player.score;
    let finalPos = player.position;

    if (card.action === 'money' && card.amount) {
      finalScore += card.amount;
    } else if (card.action === 'move' && card.position !== undefined) {
      finalPos = card.position;
      if (finalPos === 0) {
        finalScore += 200; // Advance to GO
      }
    }

    try {
      await fetch(`/api/players/${player.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score: finalScore, position: finalPos })
      });
      
      await fetchState();
      setActiveProperty(null);
      setActiveCard({ type: 'chance', card, player });
    } catch (error) {
      console.error("Failed to update player after drawing card:", error);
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

  const handleSaveGame = () => {
    setIsSavingGame(true);
  };

  const handlePayJailFine = async () => {
    if (!activeJailPlayer) return;
    try {
      sound.playRent();
      await fetch(`/api/players/${activeJailPlayer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score: activeJailPlayer.score - 50, in_jail: 0 })
      });
      setActiveJailPlayer(null);
      await fetchState();
    } catch (error) {
      console.error("Failed to pay jail fine:", error);
    }
  };

  const handleSensualAsk = async (opponentId: number) => {
    if (!activeJailPlayer) return;
    try {
      sound.playWin();
      await fetch(`/api/players/${activeJailPlayer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ in_jail: 0 })
      });
      setActiveJailPlayer(null);
      await fetchState();
    } catch (error) {
      console.error("Failed to get out of jail:", error);
    }
  };

  const handleStayInJail = () => {
    if (!activeJailPlayer) return;
    setActiveJailPlayer(null);
    advanceTurn(activeJailPlayer.id);
  };

  const handleGoldenTicketComplete = async (buyerId: number | null) => {
    if (!activeGoldenTicketPlayer) return;
    
    if (buyerId) {
      try {
        sound.playWin();
        // Add $500 to seller
        await fetch(`/api/players/${activeGoldenTicketPlayer.id}/score`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: 500 })
        });
        
        // Deduct $500 from buyer
        await fetch(`/api/players/${buyerId}/score`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: -500 })
        });
        
        await fetchState();
      } catch (error) {
        console.error("Failed to process golden ticket:", error);
      }
    }
    
    setActiveGoldenTicketPlayer(null);
  };

  const renderPlayerCard = (player: Player) => {
    const isCurrentTurn = gameState?.current_turn_player_id === player.id || 
                         (gameState?.current_turn_player_id === null && players[0].id === player.id);
    
    return (
      <div 
        key={player.id}
        className={`relative p-6 rounded-3xl border-4 transition-all ${
          isCurrentTurn ? 'border-white scale-105 shadow-[0_0_30px_rgba(255,255,255,0.2)] z-10' : 'border-zinc-800 opacity-60 scale-95'
        }`}
        style={{ backgroundColor: `${player.color}15` }}
      >
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-full shadow-inner border-2 border-white/50 flex items-center justify-center text-2xl overflow-hidden" style={{ backgroundColor: player.color }}>
            {player.avatar && player.avatar !== '👨' && player.avatar !== '👩' ? (
              <img src={player.avatar} alt={player.name} className="w-full h-full object-cover" />
            ) : (
              player.avatar || (players.findIndex(p => p.id === player.id) % 2 === 0 ? '👨' : '👩')
            )}
          </div>
          <h3 className="text-2xl font-bold truncate">{player.name}</h3>
          {pendingBets.some(b => b.playerId === player.id) && (
            <div className="ml-auto bg-indigo-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
              Bet Placed
            </div>
          )}
        </div>
        
        {/* Money display with overflowing graphics */}
        <div className="relative bg-black/60 rounded-2xl p-6 mt-6 border border-white/10 shadow-inner">
          <div className="absolute -top-8 -right-6 text-6xl rotate-12 drop-shadow-2xl pointer-events-none select-none">💵</div>
          <div className="absolute -bottom-6 -left-6 text-5xl -rotate-12 drop-shadow-2xl pointer-events-none select-none">💶</div>
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-4xl rotate-6 drop-shadow-2xl opacity-90 pointer-events-none select-none">💸</div>
          <div className="absolute -bottom-5 right-2 rotate-[24deg] drop-shadow-2xl pointer-events-none select-none bg-emerald-800 text-emerald-100 text-sm font-black px-3 py-1.5 rounded-sm border-2 border-emerald-500 shadow-lg flex items-center justify-center tracking-wider">KSh</div>
          
          <span className="text-sm text-zinc-400 uppercase tracking-widest block mb-1 font-bold">Net Worth</span>
          <span className="text-5xl lg:text-6xl font-black font-mono tracking-tighter text-green-400 drop-shadow-[0_0_15px_rgba(74,222,128,0.3)]">
            ${player.score}
          </span>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          {isCurrentTurn && (
            player.in_jail === 1 ? (
              <button 
                onClick={() => setActiveJailPlayer(player)}
                disabled={rollData.active || !!activeProperty || !!activeCard || isMoving}
                className="w-full py-4 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-black text-2xl shadow-[0_0_20px_rgba(225,29,72,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 hover:scale-105 active:scale-95"
              >
                <span className="text-3xl">🔒</span> Get Out of Jail
              </button>
            ) : (
              <button 
                onClick={() => handleRollDice(player)}
                disabled={rollData.active || !!activeProperty || !!activeCard || isMoving || player.score <= 0}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black text-2xl shadow-[0_0_20px_rgba(79,70,229,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 hover:scale-105 active:scale-95"
              >
                <span className="text-3xl">🎲</span> Roll Dice
              </button>
            )
          )}

          <button
            onClick={() => setBettingPlayer(player)}
            disabled={rollData.active || !!activeProperty || !!activeCard || isMoving || player.score <= 0}
            className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-bold text-lg border-2 border-zinc-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:scale-105 active:scale-95"
          >
            🎰 Place Bet
          </button>

          {isCurrentTurn && player.score < 50 && (
            <button
              onClick={() => setActiveGoldenTicketPlayer(player)}
              disabled={rollData.active || !!activeProperty || !!activeCard || isMoving}
              className="w-full py-3 bg-yellow-600/20 hover:bg-yellow-600/40 text-yellow-500 rounded-xl font-bold text-lg border-2 border-yellow-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:scale-105 active:scale-95"
            >
              🎟️ Golden Ticket
            </button>
          )}
        </div>

        {/* Owned Properties List */}
        {ownedProperties.filter(op => op.owner_id === player.id).length > 0 && (
          <div className="mt-6 bg-black/40 rounded-xl p-4 border border-white/5">
            <h4 className="text-xs text-zinc-400 uppercase tracking-widest font-bold mb-3">Owned Properties</h4>
            <div className="flex flex-col gap-2 pr-2">
              {ownedProperties
                .filter(op => op.owner_id === player.id)
                .map(op => {
                  const space = spaces[op.space_index];
                  return (
                    <div key={op.space_index} className="flex items-center gap-2 text-sm bg-white/5 p-2 rounded-lg">
                      {space.color ? (
                        <div className={`w-3 h-3 rounded-full ${space.color}`} />
                      ) : (
                        <div className="w-3 h-3 rounded-full bg-zinc-500 flex items-center justify-center text-[8px]">
                          {space.icon}
                        </div>
                      )}
                      <span className="truncate font-medium">{space.name}</span>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex overflow-hidden font-sans">
      {/* Overlays */}
      {rollData.active && rollData.player && (
        <DiceOverlay 
          finalValues={rollData.values} 
          playerName={rollData.player.name} 
          onComplete={handleRollComplete} 
        />
      )}

      <AnimatePresence>
        {bettingPlayer && (
          <BettingModal
            player={bettingPlayer}
            onBet={handlePlaceBet}
            onCancel={() => setBettingPlayer(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeJailPlayer && (
          <JailModal
            player={activeJailPlayer}
            opponents={players.filter(p => p.id !== activeJailPlayer.id)}
            onPayFine={handlePayJailFine}
            onSensualAsk={handleSensualAsk}
            onStayInJail={handleStayInJail}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeGoldenTicketPlayer && (
          <GoldenTicketModal
            player={activeGoldenTicketPlayer}
            opponents={players.filter(p => p.id !== activeGoldenTicketPlayer.id)}
            onComplete={handleGoldenTicketComplete}
            onCancel={() => setActiveGoldenTicketPlayer(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSavingGame && (
          <SaveGameModal
            onClose={() => setIsSavingGame(false)}
            onLoad={() => {
              fetchState();
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {betResults && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-zinc-900 border-4 border-zinc-800 p-8 rounded-3xl shadow-2xl w-full max-w-md text-center"
            >
              <h2 className="text-3xl font-black text-white mb-6">Bet Results</h2>
              <div className="flex flex-col gap-4 mb-8">
                {betResults.map((result, i) => {
                  // Play win/lose sound when results appear
                  if (i === 0) {
                    if (result.won) sound.playWin();
                    else sound.playLose();
                  }
                  return (
                    <motion.div 
                      key={i} 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.15 + 0.2 }}
                      className={`p-4 rounded-xl border-2 ${result.won ? 'bg-green-500/20 border-green-500 text-green-400' : 'bg-red-500/20 border-red-500 text-red-400'}`}
                    >
                      <div className="font-bold text-xl mb-1">{result.player.name}</div>
                      <div className="text-sm opacity-80 mb-2">Bet on {result.type}</div>
                      <div className="font-black text-2xl">
                        {result.won ? `+ $${result.amount}` : `- $${result.amount}`}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: betResults.length * 0.15 + 0.5 }}
                onClick={() => setBetResults(null)}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black text-xl transition-colors"
              >
                Continue
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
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
            onDrawCard={handleDrawCard}
            onClose={handleCloseModal}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeCard && (
          <CardModal
            type={activeCard.type}
            card={activeCard.card}
            onClose={handleCloseCardModal}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAddingPlayer && (
          <AddPlayerModal
            onAdd={handleAddPlayer}
            onCancel={() => setIsAddingPlayer(false)}
          />
        )}
      </AnimatePresence>

      {/* Left Sidebar */}
      <div className="w-[350px] lg:w-[450px] flex-shrink-0 flex p-6 gap-6 relative border-r border-white/5 bg-zinc-900/20">
        {/* Rotated Title */}
        <div className="w-24 flex items-center justify-center relative">
          <h1 className="absolute -rotate-90 text-6xl lg:text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-fuchsia-500 to-indigo-500 uppercase whitespace-nowrap">
            Adult Board Game
          </h1>
        </div>
        
        <div className="flex-grow flex flex-col justify-center gap-8 z-10">
          {players.filter((_, i) => i % 2 === 0).map(renderPlayerCard)}
          {players.length === 0 && (
            <div className="text-zinc-600 text-center font-bold italic p-8 border-2 border-dashed border-zinc-800 rounded-3xl">
              Player 1 will appear here
            </div>
          )}
        </div>
      </div>

      {/* Center Board */}
      <main className="flex-grow flex items-center justify-center p-4 lg:p-8 relative">
        <GameBoard 
          players={players} 
          ownedProperties={ownedProperties} 
          onAddPlayer={() => setIsAddingPlayer(true)}
          onReset={handleReset}
          onSaveGame={handleSaveGame}
          onMovementComplete={() => {
            if (pendingActionRef.current) {
              pendingActionRef.current();
              pendingActionRef.current = null;
            }
          }}
        />
      </main>

      {/* Right Sidebar */}
      <div className="w-[300px] lg:w-[400px] flex-shrink-0 flex flex-col justify-center p-6 gap-8 border-l border-white/5 bg-zinc-900/20">
        <div className="relative z-10 flex flex-col gap-8 w-full">
          {players.filter((_, i) => i % 2 === 1).map(renderPlayerCard)}
          {players.length <= 1 && (
            <div className="text-zinc-600 text-center font-bold italic p-8 border-2 border-dashed border-zinc-800 rounded-3xl">
              Player 2 will appear here
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
