import React from 'react';
import { HelpCircle, Gift, Train, Lightbulb, Droplet } from 'lucide-react';

export type SpaceType = 'property' | 'corner' | 'chance' | 'chest' | 'tax' | 'railroad' | 'utility';

export interface BoardSpace {
  name: string;
  type: SpaceType;
  color?: string;
  price?: number;
  action?: string;
  icon?: React.ReactNode;
}

export const spaces: BoardSpace[] = [
  { name: "GO", type: "corner", action: "COLLECT $200" },
  { name: "Sensual Massage", type: "property", color: "bg-[#8b4513]", price: 60 },
  { name: "Community Chest", type: "chest", icon: <Gift size={24} /> },
  { name: "Foot Rub", type: "property", color: "bg-[#8b4513]", price: 60 },
  { name: "Income Tax", type: "tax", action: "Pay $200", price: 200 },
  { name: "Bed Station", type: "railroad", price: 200, icon: <Train size={24} /> },
  { name: "Blindfold", type: "property", color: "bg-[#87ceeb]", price: 100 },
  { name: "Chance", type: "chance", icon: <HelpCircle size={24} /> },
  { name: "Feather Tickle", type: "property", color: "bg-[#87ceeb]", price: 100 },
  { name: "Ice Cube Play", type: "property", color: "bg-[#87ceeb]", price: 120 },
  { name: "JAIL", type: "corner", action: "Just Visiting" },
  { name: "Roleplay", type: "property", color: "bg-[#ff69b4]", price: 140 },
  { name: "Electric Toy", type: "utility", price: 150, icon: <Lightbulb size={24} /> },
  { name: "Lap Dance", type: "property", color: "bg-[#ff69b4]", price: 140 },
  { name: "Strip Tease", type: "property", color: "bg-[#ff69b4]", price: 160 },
  { name: "Couch Station", type: "railroad", price: 200, icon: <Train size={24} /> },
  { name: "Body Shots", type: "property", color: "bg-[#ffa500]", price: 180 },
  { name: "Community Chest", type: "chest", icon: <Gift size={24} /> },
  { name: "Skinny Dip", type: "property", color: "bg-[#ffa500]", price: 180 },
  { name: "Shower Together", type: "property", color: "bg-[#ffa500]", price: 200 },
  { name: "FREE PARKING", type: "corner" },
  { name: "Truth or Dare", type: "property", color: "bg-[#ff0000]", price: 220 },
  { name: "Chance", type: "chance", icon: <HelpCircle size={24} /> },
  { name: "Dirty Talk", type: "property", color: "bg-[#ff0000]", price: 220 },
  { name: "French Kiss", type: "property", color: "bg-[#ff0000]", price: 240 },
  { name: "Floor Station", type: "railroad", price: 200, icon: <Train size={24} /> },
  { name: "Spanking", type: "property", color: "bg-[#ffd700]", price: 260 },
  { name: "Handcuffs", type: "property", color: "bg-[#ffd700]", price: 260 },
  { name: "Water Works", type: "utility", price: 150, icon: <Droplet size={24} /> },
  { name: "Whip", type: "property", color: "bg-[#ffd700]", price: 280 },
  { name: "GO TO JAIL", type: "corner" },
  { name: "Quickie", type: "property", color: "bg-[#008000]", price: 300 },
  { name: "Morning Wood", type: "property", color: "bg-[#008000]", price: 300 },
  { name: "Community Chest", type: "chest", icon: <Gift size={24} /> },
  { name: "69", type: "property", color: "bg-[#008000]", price: 320 },
  { name: "Kitchen Station", type: "railroad", price: 200, icon: <Train size={24} /> },
  { name: "Chance", type: "chance", icon: <HelpCircle size={24} /> },
  { name: "Kama Sutra", type: "property", color: "bg-[#00008b]", price: 350 },
  { name: "Luxury Tax", type: "tax", action: "Pay $100", price: 100 },
  { name: "All Night Long", type: "property", color: "bg-[#00008b]", price: 400 },
];

export interface GameCard {
  text: string;
  action: 'money' | 'move' | 'sensual';
  amount?: number;
  position?: number;
}

export const chanceCards: GameCard[] = [
  { text: "Blindfolded Touches: One partner is blindfolded while the other uses different textures (feathers, ice, silk) on their skin.", action: 'sensual' },
  { text: "Oil Massage: Using warm, scented oils to massage specific, sensitive, or non-traditional body areas.", action: 'sensual' },
  { text: "Blind Taste Test: Feeding the partner foods or liquids while blindfolded to heighten taste and scent.", action: 'sensual' },
  { text: "Whispered Desires: Whispering a fantasy or a specific, slow instruction directly into the partner’s ear.", action: 'sensual' },
  { text: "Striptease/Strip Game: Performing a slow dance or stripping to music, or turning a standard game (like cards) into a strip game.", action: 'sensual' },
  { text: "Body Canvas: Using edible paint, chocolate, or lotion to draw or write on the partner's body.", action: 'sensual' },
  { text: "Slow-Motion Undressing: One partner undresses the other as slowly as possible, focusing on the suspense.", action: 'sensual' },
  { text: "Surprise Kisses: Kissing in unexpected, non-erogenous zones (e.g., behind the knee, nape of the neck).", action: 'sensual' },
  { text: "Role-Playing: Dressing up or acting as characters to create a new, exciting scenario.", action: 'sensual' },
  { text: "Playful Restraint: Using scarves or ties to bind wrists or ankles gently to the bedframe.", action: 'sensual' },
  { text: "The Tease: Allowing touch but stopping just before climax, forcing the partner to ask for more.", action: 'sensual' },
  { text: "Sensual Grooming: Brushing the partner's hair, shaving their skin, or applying lotion in a slow, focused manner.", action: 'sensual' },
];

export const communityChestCards: GameCard[] = [
  { text: "Bank error in your favor. Collect $200 to spend on dates.", action: 'money', amount: 200 },
  { text: "Doctor's fee for a checkup. Pay $50.", action: 'money', amount: -50 },
  { text: "Sold some old lingerie. You get $50.", action: 'money', amount: 50 },
  { text: "Romantic getaway fund matures. Receive $100.", action: 'money', amount: 100 },
  { text: "Tax refund! Collect $20.", action: 'money', amount: 20 },
  { text: "Pay hotel fees of $100.", action: 'money', amount: -100 },
  { text: "Receive $25 for giving good advice.", action: 'money', amount: 25 },
  { text: "Buy drinks for the table. Pay $50.", action: 'money', amount: -50 },
];
