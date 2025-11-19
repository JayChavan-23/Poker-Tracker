export interface FileDetails {
  fileName: string;
  fileSize: number;
  handCount: number;
  dateRange: {
    start: string | null;
    end: string | null;
  };
  stakes: string | null;
  tableType: string | null;
  totalPlayers: number;
  uploadDate: string;
}

export interface ParsedHand {
  handId: string;
  tableId: string;
  timestamp: string;
  stakes: string;
  smallBlind: number;
  bigBlind: number;
  players: Player[];
  heroPlayerId: string | null;
  actions: Action[];
  board: string[];
  pot: number;
  heroResult: number;
  heroHoleCards: string[];
  heroPosition: string;
  playerCount: number;
  // Additional parsed data
  wentToShowdown: boolean;
  wonAtShowdown: boolean;
  sawFlop: boolean;
  sawTurn: boolean;
  sawRiver: boolean;
  heroHandStrength: string | null;
  wasAllIn: boolean;
  allInWon: boolean;
  wasStealAttempt: boolean;
  stealSucceeded: boolean;
  faced3Bet: boolean;
  foldedTo3Bet: boolean;
  facedCBet: boolean;
  foldedToCBet: boolean;
  was4Bet: boolean;
}

export interface Player {
  seat: number;
  name: string;
  playerId: string;
  position: string;
  stack: number;
  isHero: boolean;
}

export interface Action {
  street: 'preflop' | 'flop' | 'turn' | 'river';
  playerId: string;
  playerName: string;
  action: 'fold' | 'check' | 'call' | 'bet' | 'raise' | 'allin';
  amount: number;
  isHero: boolean;
  isPreFlopRaise?: boolean;
  is3Bet?: boolean;
  isCBet?: boolean;
}

export interface FilterOptions {
  holeCards: string;
  position: string;
  playerCount: string;
  playerId: string;
  blindStakes: string;
}

export interface PokerStats {
  vpip: number;
  pfr: number;
  threeBetFreq: number;
  threeBetSize: number;
  cbetFreq: number;
  cbetSize: number;
  profitLoss: number;
  allInEV: number;
  totalHands: number;
  // New stats
  wtsd: number; // Went to Showdown
  wsd: number; // Won at Showdown
  sawFlop: number;
  sawTurn: number;
  sawRiver: number;
  foldTo3Bet: number;
  foldToCBet: number;
  fourBetFreq: number;
  stealAttempts: number;
  stealSuccess: number;
  allInFreq: number;
  allInWinRate: number;
}
