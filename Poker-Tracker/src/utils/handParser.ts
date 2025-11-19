import type { ParsedHand, Player, Action } from '../types/handHistory';

export function parseHandHistory(text: string): ParsedHand[] {
  const hands: ParsedHand[] = [];
  
  // Split by hand headers - more reliable than double newlines
  const handHeaderRegex = /Ignition Hand #\d+/g;
  const matches: number[] = [];
  let match;
  
  while ((match = handHeaderRegex.exec(text)) !== null) {
    matches.push(match.index);
  }

  if (matches.length === 0) {
    return hands;
  }

  // Split text into hand blocks starting from each match
  const handBlocks: string[] = [];
  for (let i = 0; i < matches.length; i++) {
    const start = matches[i];
    const end = i < matches.length - 1 ? matches[i + 1] : text.length;
    handBlocks.push(text.substring(start, end));
  }

  for (const block of handBlocks) {
    try {
      const hand = parseSingleHand(block);
      if (hand) {
        hands.push(hand);
      }
    } catch (error) {
      // Silently skip invalid hands
    }
  }
  return hands;
}

function parseSingleHand(block: string): ParsedHand | null {
  const lines = block.split('\n');
  let handId = '';
  let tableId = '';
  let timestamp = '';
  let stakes = '';
  let smallBlind = 0;
  let bigBlind = 0;
  const players: Player[] = [];
  let heroPlayerId: string | null = null;
  const actions: Action[] = [];
  const board: string[] = [];
  let pot = 0;
  let heroResult = 0;
  let heroHoleCards: string[] = [];
  let heroPosition = '';
  let wentToShowdown = false;
  let wonAtShowdown = false;
  let sawFlop = false;
  let sawTurn = false;
  let sawRiver = false;
  let heroHandStrength: string | null = null;
  let wasAllIn = false;
  let allInWon = false;
  let wasStealAttempt = false;
  let stealSucceeded = false;
  let faced3Bet = false;
  let foldedTo3Bet = false;
  let facedCBet = false;
  let foldedToCBet = false;
  let was4Bet = false;

  // Parse hand header
  const handHeaderMatch = lines[0].match(/Ignition Hand #(\d+) TBL#(\d+) .* - (\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})/);
  if (handHeaderMatch) {
    handId = handHeaderMatch[1];
    tableId = handHeaderMatch[2];
    timestamp = handHeaderMatch[3];
  }

  // Parse table info and stakes
  for (const line of lines) {
    if (line.startsWith('Table Info:')) {
      const stakesMatch = line.match(/Stakes: \$([\d.]+)-\$([\d.]+)/);
      if (stakesMatch) {
        smallBlind = parseFloat(stakesMatch[1]);
        bigBlind = parseFloat(stakesMatch[2]);
        stakes = `$${smallBlind}-$${bigBlind}`;
      }
    }
  }

  // Parse players
  const playerIdMap: Record<number, string> = {};
  for (const line of lines) {
    if (line.startsWith('Seat ')) {
      const seatMatch = line.match(/Seat (\d+): (.+?) \(\$([\d.]+) in chips\)/);
      if (seatMatch) {
        const seat = parseInt(seatMatch[1]);
        const name = seatMatch[2].replace(' [ME]', '').trim();
        const stack = parseFloat(seatMatch[3]);
        const isHero = seatMatch[2].includes('[ME]');
        let position = name;

        // Extract position from name
        const positionMatch = name.match(/^(UTG\+?\d*|MP\+?\d*|CO|BTN|SB|BB|Dealer|Small Blind|Big Blind)/);
        if (positionMatch) {
          position = positionMatch[1];
          if (position === 'Small Blind') position = 'SB';
          if (position === 'Big Blind') position = 'BB';
          if (position === 'Dealer') position = 'BTN';
        }

        players.push({
          seat,
          name,
          playerId: '',
          position,
          stack,
          isHero,
        });

        if (isHero) {
          heroPosition = position;
        }
      }
    }

    // Parse player IDs
    if (line.startsWith('Player Info:')) {
      const playerInfoMatch = line.match(/Seat(\d+): (P\d+-[\w]+)/g);
      if (playerInfoMatch) {
        playerInfoMatch.forEach(info => {
          const match = info.match(/Seat(\d+): (P\d+-[\w]+)/);
          if (match) {
            const seat = parseInt(match[1]);
            const playerId = match[2];
            playerIdMap[seat] = playerId;
            const player = players.find(p => p.seat === seat);
            if (player) {
              player.playerId = playerId;
              if (player.isHero) {
                heroPlayerId = playerId;
              }
            }
          }
        });
      }
    }
  }

  // If hero player ID not found, try to find hero by seat number
  if (!heroPlayerId) {
    const heroPlayer = players.find(p => p.isHero);
    if (heroPlayer) {
      // Try to find player ID from Player Info or use a placeholder
      heroPlayerId = heroPlayer.playerId || `HERO-${heroPlayer.seat}`;
      heroPlayer.playerId = heroPlayerId;
    } else {
      return null;
    }
  }

  // Parse hole cards
  for (const line of lines) {
    if (line.includes('[ME]') && line.includes('Card dealt to a spot')) {
      const cardsMatch = line.match(/\[([\w\s]+)\]/);
      if (cardsMatch) {
        heroHoleCards = cardsMatch[1].split(' ').filter(c => c.length === 2);
      }
    }
  }

  // Parse actions with street detection
  let currentStreet: 'preflop' | 'flop' | 'turn' | 'river' = 'preflop';
  let preFlopRaisePlayer: string | null = null;
  const preFlopRaises: Action[] = [];
  let heroFoldedPreFlop = false;
  let heroFoldedFlop = false;
  let heroFoldedTurn = false;
  let heroFoldedRiver = false;
  let heroAllInAction: Action | null = null;
  let heroPreFlopRaise: Action | null = null;
  let heroFaced3Bet = false;
  let heroFacedCBet = false;
  let heroMade4Bet = false;

  for (const line of lines) {
    // Detect street changes
    if (line.includes('*** FLOP ***')) {
      currentStreet = 'flop';
      const flopMatch = line.match(/\[([\w\s]+)\]/);
      if (flopMatch) {
        board.push(...flopMatch[1].split(' ').filter(c => c.length === 2));
      }
      // Hero saw flop if they didn't fold preflop
      if (!heroFoldedPreFlop) {
        sawFlop = true;
      }
    } else if (line.includes('*** TURN ***')) {
      currentStreet = 'turn';
      const turnMatch = line.match(/\[[\w\s]+\]\s*\[(\w+)\]/);
      if (turnMatch) {
        board.push(turnMatch[1]);
      }
      // Hero saw turn if they didn't fold on flop
      if (!heroFoldedPreFlop && !heroFoldedFlop) {
        sawTurn = true;
      }
    } else if (line.includes('*** RIVER ***')) {
      currentStreet = 'river';
      const riverMatch = line.match(/\[[\w\s]+\]\s*\[(\w+)\]/);
      if (riverMatch) {
        board.push(riverMatch[1]);
      }
      // Hero saw river if they didn't fold on turn
      if (!heroFoldedPreFlop && !heroFoldedFlop && !heroFoldedTurn) {
        sawRiver = true;
      }
    }

    // Parse actions
    const action = parseActionLine(line, currentStreet, heroPlayerId, playerIdMap, players);
    if (action) {
      // Track hero folds by street
      if (action.isHero && action.action === 'fold') {
        if (currentStreet === 'preflop') heroFoldedPreFlop = true;
        else if (currentStreet === 'flop') heroFoldedFlop = true;
        else if (currentStreet === 'turn') heroFoldedTurn = true;
        else if (currentStreet === 'river') heroFoldedRiver = true;
      }

      // Track all-in actions
      if (action.isHero && action.action === 'allin') {
        wasAllIn = true;
        heroAllInAction = action;
      }

      // Track pre-flop raises for 3-bet/4-bet detection
      if (currentStreet === 'preflop' && (action.action === 'raise' || action.action === 'bet')) {
        preFlopRaises.push(action);
        if (preFlopRaises.length === 1) {
          preFlopRaisePlayer = action.playerId;
        }
        
        if (action.isHero) {
          heroPreFlopRaise = action;
        }

        // Detect 3-bet (2nd raise) and 4-bet (3rd raise)
        if (preFlopRaises.length >= 2) {
          const previousRaise = preFlopRaises[preFlopRaises.length - 2];
          if (action.isHero && previousRaise.playerId !== action.playerId) {
            // Hero made a 3-bet or 4-bet
            if (preFlopRaises.length === 2) {
              action.is3Bet = true;
            } else if (preFlopRaises.length >= 3) {
              was4Bet = true;
            }
          } else if (!action.isHero && previousRaise.isHero) {
            // Hero faced a 3-bet
            heroFaced3Bet = true;
          }
        }
      }

      // Detect continuation bets (hero bets on flop after raising pre-flop)
      if (currentStreet === 'flop' && action.action === 'bet' && action.isHero && preFlopRaisePlayer === heroPlayerId) {
        action.isCBet = true;
      }

      // Detect hero facing a c-bet (opponent bets on flop after raising pre-flop)
      if (currentStreet === 'flop' && action.action === 'bet' && !action.isHero) {
        const opponentPreFlopRaise = preFlopRaises.find(r => r.playerId === action.playerId);
        if (opponentPreFlopRaise) {
          heroFacedCBet = true;
        }
      }

      actions.push(action);
    }
  }

  // Track if hero folded to 3-bet or c-bet
  if (heroFaced3Bet && heroFoldedPreFlop) {
    foldedTo3Bet = true;
  }
  if (heroFacedCBet && heroFoldedFlop) {
    foldedToCBet = true;
  }

  // Detect steal attempts (raise from BTN/SB/BB when folded to)
  if (heroPreFlopRaise && (heroPosition === 'BTN' || heroPosition === 'SB' || heroPosition === 'BB')) {
    // Check if all players before hero folded
    const preFlopActionsBeforeHero = actions.filter(a => 
      a.street === 'preflop' && 
      a.playerId !== heroPlayerId &&
      actions.indexOf(a) < actions.indexOf(heroPreFlopRaise!)
    );
    const allFoldedBeforeHero = preFlopActionsBeforeHero.every(a => a.action === 'fold');
    if (allFoldedBeforeHero) {
      wasStealAttempt = true;
      // Steal succeeded if no one called/raised after hero's raise
      const actionsAfterHeroRaise = actions.filter(a => 
        a.street === 'preflop' && 
        actions.indexOf(a) > actions.indexOf(heroPreFlopRaise!)
      );
      const noCallOrRaise = actionsAfterHeroRaise.every(a => a.action === 'fold');
      if (noCallOrRaise) {
        stealSucceeded = true;
      }
    }
  }

  // Parse pot and result, showdown information, and all-in wins
  // Note: "Hand result" in Ignition format is the net profit/loss for the hand
  for (const line of lines) {
    // Parse hero hand result
    if (line.includes('[ME]') && line.includes('Hand result')) {
      const resultMatch = line.match(/Hand result.*?\$([\d.-]+)/);
      if (resultMatch) {
        heroResult = parseFloat(resultMatch[1]);
      }
    }

    // Parse showdown information
    if (line.includes('[ME]') && line.includes('Showdown')) {
      wentToShowdown = true;
      const strengthMatch = line.match(/Showdown.*?\((.+?)\)/);
      if (strengthMatch) {
        heroHandStrength = strengthMatch[1];
      }
    }

    // Parse "Does not show" - still went to showdown but didn't show cards
    if (line.includes('[ME]') && line.includes('Does not show')) {
      wentToShowdown = true;
      const strengthMatch = line.match(/Does not show.*?\((.+?)\)/);
      if (strengthMatch) {
        heroHandStrength = strengthMatch[1];
      }
    }

    // Parse "Mucks" - went to showdown but mucked
    if (line.includes('[ME]') && line.includes('Mucks')) {
      wentToShowdown = true;
      const strengthMatch = line.match(/Mucks.*?\((.+?)\)/);
      if (strengthMatch) {
        heroHandStrength = strengthMatch[1];
      }
    }

    // Parse total pot
    if (line.startsWith('Total Pot')) {
      const potMatch = line.match(/Total Pot\(\$([\d.]+)\)/);
      if (potMatch) {
        pot = parseFloat(potMatch[1]);
      }
    }
  }

  // Determine if hero won at showdown (must have gone to showdown AND won money)
  if (wentToShowdown && heroResult > 0) {
    wonAtShowdown = true;
  }

  // Determine if hero won when all-in
  if (wasAllIn && heroResult > 0) {
    allInWon = true;
  }

  // Set faced3Bet flag
  faced3Bet = heroFaced3Bet;

  return {
    handId,
    tableId,
    timestamp,
    stakes,
    smallBlind,
    bigBlind,
    players,
    heroPlayerId,
    actions,
    board,
    pot,
    heroResult,
    heroHoleCards,
    heroPosition,
    playerCount: players.length,
    wentToShowdown,
    wonAtShowdown,
    sawFlop,
    sawTurn,
    sawRiver,
    heroHandStrength,
    wasAllIn,
    allInWon,
    wasStealAttempt,
    stealSucceeded,
    faced3Bet,
    foldedTo3Bet,
    facedCBet,
    foldedToCBet,
    was4Bet,
  };
}

function parseActionLine(
  line: string,
  street: 'preflop' | 'flop' | 'turn' | 'river',
  heroPlayerId: string,
  playerIdMap: Record<number, string>,
  players: Player[]
): Action | null {
  // Match player name at start of line
  const playerNameMatch = line.match(/^(.+?)\s*:/);
  if (!playerNameMatch) return null;

  const playerName = playerNameMatch[1].trim();
  const isHero = playerName.includes('[ME]');
  const cleanName = playerName.replace(' [ME]', '').trim();

  // Find player
  const player = players.find(p => p.name === cleanName || p.name.includes(cleanName));
  if (!player) return null;

  const playerId = player.playerId || playerIdMap[player.seat] || '';

  let actionType: Action['action'] | null = null;
  let amount = 0;

  if (line.includes('Folds')) {
    actionType = 'fold';
  } else if (line.includes('Checks')) {
    actionType = 'check';
  } else if (line.includes('Calls')) {
    actionType = 'call';
    const callMatch = line.match(/Calls \$([\d.]+)/);
    if (callMatch) {
      amount = parseFloat(callMatch[1]);
    }
  } else if (line.includes('Bets')) {
    actionType = 'bet';
    const betMatch = line.match(/Bets \$([\d.]+)/);
    if (betMatch) {
      amount = parseFloat(betMatch[1]);
    }
  } else if (line.includes('Raises') || line.includes('All-in(raise)')) {
    actionType = line.includes('All-in') ? 'allin' : 'raise';
    const raiseMatch = line.match(/Raises?\s+\$([\d.]+)\s+to\s+\$([\d.]+)/);
    if (raiseMatch) {
      amount = parseFloat(raiseMatch[2]);
    }
  } else if (line.includes('All-in')) {
    actionType = 'allin';
    const allinMatch = line.match(/All-in.*\$([\d.]+)/);
    if (allinMatch) {
      amount = parseFloat(allinMatch[1]);
    }
  }

  if (!actionType) return null;

  return {
    street,
    playerId,
    playerName: cleanName,
    action: actionType,
    amount,
    isHero,
    isPreFlopRaise: street === 'preflop' && (actionType === 'raise' || actionType === 'bet'),
  };
}
