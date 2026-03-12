export interface Player {
  id: number;
  name: string;
  score: number;
  position: number;
  color: string;
  avatar: string | null;
  in_jail: number;
}

export interface GameState {
  id: number;
  current_turn_player_id: number | null;
  status: 'waiting' | 'playing' | 'finished';
  updated_at: string;
}

export interface OwnedProperty {
  space_index: number;
  owner_id: number;
}
