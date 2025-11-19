import type { ParsedHand, FilterOptions, PokerStats } from '../types/handHistory';

export function calculateStats(hands: ParsedHand[], filters: FilterOptions): PokerStats {
  if (hands.length === 0) {
    return {
      vpip: 0,
      pfr: 0,
      threeBetFreq: 0,
      threeBetSize: 0,
      cbetFreq: 0,
      cbetSize: 0,
      profitLoss: 0,
      allInEV: 0,
      totalHands: 0,
      wtsd: 0,
      wsd: 0,
      sawFlop: 0,
      sawTurn: 0,
      sawRiver: 0,
      foldTo3Bet: 0,
      foldToCBet: 0,
      fourBetFreq: 0,
      stealAttempts: 0,
      stealSuccess: 0,
      allInFreq: 0,
      allInWinRate: 0,
    };
  }

  // Filter hands based on filter options
  const filteredHands = filterHands(hands, filters);

  let vpipCount = 0;
  let pfrCount = 0;
  let threeBetCount = 0;
  let threeBetTotalSize = 0;
  let cbetOpportunities = 0;
  let cbetCount = 0;
  let cbetTotalSize = 0;
  let totalProfitLoss = 0;
  let allInEVTotal = 0;
  let eligibleHands = 0;
  
  // New stats counters
  let wtsdCount = 0;
  let wsdCount = 0;
  let sawFlopCount = 0;
  let sawTurnCount = 0;
  let sawRiverCount = 0;
  let faced3BetCount = 0;
  let foldedTo3BetCount = 0;
  let facedCBetCount = 0;
  let foldedToCBetCount = 0;
  let fourBetCount = 0;
  let stealAttemptsCount = 0;
  let stealSuccessCount = 0;
  let allInCount = 0;
  let allInWinCount = 0;

  for (const hand of filteredHands) {
    if (!hand.heroPlayerId || hand.heroHoleCards.length === 0) continue;

    eligibleHands++;

    // Check VPIP (Voluntarily Put In Pot) - must have voluntarily put money in (not just posted blinds)
    const preFlopActions = hand.actions.filter(a => a.street === 'preflop' && a.isHero);
    // VPIP means hero voluntarily put money in (call, raise, bet) - not just fold or check
    const hasVPIP = preFlopActions.some(a => 
      a.action === 'call' || a.action === 'raise' || a.action === 'bet' || a.action === 'allin'
    );
    if (hasVPIP) {
      vpipCount++;
    }

    // Check PFR (Pre-Flop Raise)
    const hasPFR = preFlopActions.some(a => (a.action === 'raise' || a.action === 'bet') && a.isHero);
    if (hasPFR) {
      pfrCount++;
    }

    // Check 3Bet
    const threeBetAction = hand.actions.find(a => a.is3Bet && a.isHero);
    if (threeBetAction) {
      threeBetCount++;
      threeBetTotalSize += threeBetAction.amount;
    }

    // Check 4Bet
    if (hand.was4Bet) {
      fourBetCount++;
    }

    // Check CBet opportunities and frequency
    const preFlopRaise = hand.actions.find(a => a.street === 'preflop' && (a.action === 'raise' || a.action === 'bet') && a.isHero);
    if (preFlopRaise) {
      const flopActions = hand.actions.filter(a => a.street === 'flop' && a.isHero);
      if (flopActions.length > 0) {
        cbetOpportunities++;
        const cbetAction = flopActions.find(a => a.isCBet);
        if (cbetAction) {
          cbetCount++;
          cbetTotalSize += cbetAction.amount;
        }
      }
    }

    // Calculate profit/loss
    totalProfitLoss += hand.heroResult;

    // Calculate All-in EV (simplified - would need equity calculation for accurate EV)
    // For now, using actual result as approximation
    const allInAction = hand.actions.find(a => a.action === 'allin' && a.isHero);
    if (allInAction) {
      // In a real implementation, you'd calculate equity at the time of all-in
      // For MVP, we'll use the actual result
      allInEVTotal += hand.heroResult;
    }

    // Track new stats using parsed data
    if (hand.wentToShowdown) {
      wtsdCount++;
    }
    if (hand.wonAtShowdown) {
      wsdCount++;
    }
    if (hand.sawFlop) {
      sawFlopCount++;
    }
    if (hand.sawTurn) {
      sawTurnCount++;
    }
    if (hand.sawRiver) {
      sawRiverCount++;
    }
    if (hand.faced3Bet) {
      faced3BetCount++;
      if (hand.foldedTo3Bet) {
        foldedTo3BetCount++;
      }
    }
    if (hand.facedCBet) {
      facedCBetCount++;
      if (hand.foldedToCBet) {
        foldedToCBetCount++;
      }
    }
    if (hand.wasStealAttempt) {
      stealAttemptsCount++;
      if (hand.stealSucceeded) {
        stealSuccessCount++;
      }
    }
    if (hand.wasAllIn) {
      allInCount++;
      if (hand.allInWon) {
        allInWinCount++;
      }
    }
  }

  return {
    vpip: eligibleHands > 0 ? (vpipCount / eligibleHands) * 100 : 0,
    pfr: eligibleHands > 0 ? (pfrCount / eligibleHands) * 100 : 0,
    threeBetFreq: eligibleHands > 0 ? (threeBetCount / eligibleHands) * 100 : 0,
    threeBetSize: threeBetCount > 0 ? threeBetTotalSize / threeBetCount : 0,
    cbetFreq: cbetOpportunities > 0 ? (cbetCount / cbetOpportunities) * 100 : 0,
    cbetSize: cbetCount > 0 ? cbetTotalSize / cbetCount : 0,
    profitLoss: totalProfitLoss,
    allInEV: allInEVTotal,
    totalHands: eligibleHands,
    wtsd: eligibleHands > 0 ? (wtsdCount / eligibleHands) * 100 : 0,
    wsd: wtsdCount > 0 ? (wsdCount / wtsdCount) * 100 : 0,
    sawFlop: eligibleHands > 0 ? (sawFlopCount / eligibleHands) * 100 : 0,
    sawTurn: eligibleHands > 0 ? (sawTurnCount / eligibleHands) * 100 : 0,
    sawRiver: eligibleHands > 0 ? (sawRiverCount / eligibleHands) * 100 : 0,
    foldTo3Bet: faced3BetCount > 0 ? (foldedTo3BetCount / faced3BetCount) * 100 : 0,
    foldToCBet: facedCBetCount > 0 ? (foldedToCBetCount / facedCBetCount) * 100 : 0,
    fourBetFreq: eligibleHands > 0 ? (fourBetCount / eligibleHands) * 100 : 0,
    stealAttempts: stealAttemptsCount,
    stealSuccess: stealAttemptsCount > 0 ? (stealSuccessCount / stealAttemptsCount) * 100 : 0,
    allInFreq: eligibleHands > 0 ? (allInCount / eligibleHands) * 100 : 0,
    allInWinRate: allInCount > 0 ? (allInWinCount / allInCount) * 100 : 0,
  };
}

function filterHands(hands: ParsedHand[], filters: FilterOptions): ParsedHand[] {
  const filtered = hands.filter(hand => {
    // Filter by hole cards
    if (filters.holeCards && filters.holeCards.trim()) {
      // If no hole cards, skip this hand
      if (!hand.heroHoleCards || hand.heroHoleCards.length !== 2) {
        return false;
      }
      
      const formattedCards = formatHoleCards(hand.heroHoleCards);
      const filterStr = filters.holeCards.toUpperCase().trim();
      
      // If formatted cards couldn't be created, skip
      if (!formattedCards) {
        return false;
      }
      
      // Support multiple formats: "AA", "AKs", "AK", "Jd Jh", etc.
      // Compare case-insensitively to handle any edge cases
      const formattedUpper = formattedCards.toUpperCase();
      const filterUpper = filterStr.toUpperCase();
      
      if (filterStr.length === 2) {
        // Format like "AA" (pocket pair) or "AK" (offsuit)
        // For pocket pairs: formattedCards will be exactly "AA", "KK", etc.
        // For offsuit: formattedCards will be exactly "AK", "T7", etc.
        // For suited: formattedCards will be "AKs", "95s", etc. - won't match 2-char search
        if (formattedUpper !== filterUpper) {
          return false;
        }
      } else if (filterStr.length === 3 && filterStr.toUpperCase().endsWith('S')) {
        // Format like "AKs" (suited) - exact match
        if (formattedUpper !== filterUpper) {
          return false;
        }
      } else {
        // Try to match raw card format like "Jd Jh" or "JdJh" or "KdKs"
        const cardsStr = hand.heroHoleCards.join('').toUpperCase().replace(/\s/g, '');
        const filterCardsStr = filterStr.toUpperCase().replace(/\s/g, '');
        // Check raw format (e.g., "KDKS" matches "KdKs")
        // Also check if filterStr matches the formatted cards (case-insensitive)
        if (!cardsStr.includes(filterCardsStr) && formattedUpper !== filterUpper && !formattedUpper.startsWith(filterUpper)) {
          return false;
        }
      }
    }

    // Filter by position
    if (filters.position) {
      if (hand.heroPosition !== filters.position) {
        return false;
      }
    }

    // Filter by player count
    if (filters.playerCount) {
      const count = parseInt(filters.playerCount);
      if (hand.playerCount !== count) {
        return false;
      }
    }

    // Filter by player ID
    if (filters.playerId) {
      const playerExists = hand.players.some(p => 
        p.playerId.toLowerCase().includes(filters.playerId.toLowerCase())
      );
      if (!playerExists) {
        return false;
      }
    }

    // Filter by blind stakes
    if (filters.blindStakes) {
      if (hand.stakes !== filters.blindStakes) {
        return false;
      }
    }

    return true;
  });
  
  // Debug: only log when filtering is active
  if (filters.holeCards && filters.holeCards.trim()) {
    console.log(`Filter "${filters.holeCards}": ${filtered.length} hands matched out of ${hands.length} total`);
  }
  
  return filtered;
}

export function formatHoleCards(cards: string[]): string {
  if (cards.length !== 2) return '';
  const [card1, card2] = cards;
  // Convert to uppercase to ensure consistent formatting
  const rank1 = card1[0].toUpperCase();
  const suit1 = card1[1].toLowerCase();
  const rank2 = card2[0].toUpperCase();
  const suit2 = card2[1].toLowerCase();

  if (rank1 === rank2) {
    return `${rank1}${rank2}`;
  }

  const isSuited = suit1 === suit2;
  const ranks = [rank1, rank2].sort((a, b) => {
    const order = '23456789TJQKA';
    return order.indexOf(b) - order.indexOf(a);
  });

  return isSuited ? `${ranks[0]}${ranks[1]}s` : `${ranks[0]}${ranks[1]}`;
}

