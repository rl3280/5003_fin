export const PHASE = Object.freeze({
  BOOT: 'BOOT',
  INVESTIGATE: 'INVESTIGATE_ECOSYSTEM',
  GATHER: 'GATHER_AND_STRATEGIZE',
  REACTION: 'ACTION_REACTION',
  DROP: 'THE_DROP_ARGUMENT',
  DEBATE: 'PEER_CHALLENGE_AND_VOTE',
  SCORING: 'CONSENSUS_SCORING',
  GAME_OVER: 'GAME_OVER'
});

export function hydrateDeckFromDOM(registry) {
  if (!registry) throw new Error('Card registry is missing.');
  const cards = [];
  const ids = new Set();
  for (const element of registry.querySelectorAll('article.card[data-card-id]')) {
    const { cardId, class: cardClass, suit, stance, points, count, feature } = element.dataset;
    const copies = Number(count);
    const value = Number(points);
    if (!cardId || ids.has(cardId) || !['News', 'Context', 'Evidence', 'Action'].includes(cardClass) ||
        !Number.isInteger(copies) || copies < 1 || !Number.isInteger(value) || value < 0 ||
        (cardClass === 'Evidence' ? !['true', 'false'].includes(stance) : stance !== '')) {
      throw new Error(`Invalid card template: ${cardId || '(missing ID)'}.`);
    }
    ids.add(cardId);
    for (let index = 1; index <= copies; index += 1) {
      cards.push(Object.freeze({
        id: cardId,
        instanceId: copies === 1 ? cardId : `${cardId}#${index}`,
        cardClass,
        suit: suit || null,
        stance: stance === '' ? null : stance === 'true',
        points: value,
        feature: feature || '',
        templateEl: element
      }));
    }
  }
  const countClass = name => cards.filter(card => card.cardClass === name).length;
  if (ids.size !== 91 || countClass('News') !== 15 || countClass('Context') !== 8 ||
      countClass('Evidence') !== 56 || countClass('Action') !== 22) {
    throw new Error('Card registry does not contain the expected 101 cards.');
  }
  return Object.freeze(cards);
}

export function shuffle(cards, random = Math.random) {
  const result = [...cards];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const value = random();
    if (!(value >= 0 && value < 1)) throw new Error('Random source must return a number from 0 to less than 1.');
    const j = Math.floor(value * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createGame(registry, { random = Math.random, botCount = 2, targetScore = 5 } = {}) {
  if (!Number.isInteger(botCount) || botCount < 1 || botCount > 3 ||
      !Number.isInteger(targetScore) || targetScore < 1 || typeof random !== 'function') {
    throw new Error('Invalid game settings.');
  }
  const catalog = hydrateDeckFromDOM(registry);
  const players = Array.from({ length: botCount + 1 }, (_, index) => ({
    id: index === 0 ? 'human' : `bot-${index}`,
    name: index === 0 ? 'Investigator (You)' : `Sheep Bot ${index}`,
    isBot: index !== 0,
    score: 0,
    hand: [],
    stagedCardIds: [],
    submittedEvidence: null,
    submittedStance: null,
    overruledCardIds: [],
    isHandRevealed: false
  }));
  return {
    phase: PHASE.BOOT, catalog, random, players, targetScore,
    roundNumber: 0, turnIndex: 0, nextRoundStarter: 0,
    hasPlayedActionThisTurn: false, skippedPlayerIds: [],
    newsDeck: shuffle(catalog.filter(card => card.cardClass === 'News'), random),
    newsDiscard: [], activeNews: null,
    contextDeck: [], contextDiscard: [], activeContexts: [],
    drawDeck: [], drawDiscard: [], lockedDiscardIds: [],
    pendingAction: null, challengedPlayerId: null, statusBanner: ''
  };
}

export function requirePhase(state, phase) {
  if (state.phase !== phase) throw new Error(`Expected ${phase}; current phase is ${state.phase}.`);
}

export function getPlayer(state, playerId) {
  const player = state.players.find(item => item.id === playerId);
  if (!player) throw new Error(`Unknown player: ${playerId}.`);
  return player;
}

export function getActivePlayer(state) {
  return state.players[state.turnIndex];
}

export function takeFromDeck(state, deckKey, discardKey) {
  if (state[deckKey].length === 0 && state[discardKey].length > 0) {
    const available = state[discardKey].filter(card => !state.lockedDiscardIds.includes(card.instanceId));
    state[discardKey] = state[discardKey].filter(card => state.lockedDiscardIds.includes(card.instanceId));
    state[deckKey] = shuffle(available, state.random);
  }
  return state[deckKey].pop() || null;
}

export function drawCards(state, player, count) {
  let drawn = 0;
  while (drawn < count) {
    const card = takeFromDeck(state, 'drawDeck', 'drawDiscard');
    if (!card) {
      state.statusBanner = `Only ${drawn} of ${count} requested cards could be drawn; the deck is exhausted.`;
      break;
    }
    player.hand.push(card);
    drawn += 1;
  }
  return drawn;
}

export function startRound(state) {
  if (![PHASE.BOOT, PHASE.SCORING].includes(state.phase)) {
    throw new Error('A round can only start at boot or after scoring.');
  }
  state.phase = PHASE.INVESTIGATE;
  state.roundNumber += 1;
  state.turnIndex = state.nextRoundStarter;
  state.hasPlayedActionThisTurn = false;
  state.skippedPlayerIds = [];
  state.pendingAction = null;
  state.lockedDiscardIds = [];
  state.challengedPlayerId = null;
  if (state.activeNews) state.newsDiscard.push(state.activeNews);
  state.activeNews = takeFromDeck(state, 'newsDeck', 'newsDiscard');
  if (!state.activeNews) throw new Error('No News card is available.');
  state.contextDeck = shuffle(state.catalog.filter(card => card.cardClass === 'Context'), state.random);
  state.contextDiscard = [];
  state.activeContexts = state.contextDeck.splice(-4);
  state.drawDeck = shuffle(state.catalog.filter(card => ['Evidence', 'Action'].includes(card.cardClass)), state.random);
  state.drawDiscard = [];
  for (const player of state.players) {
    player.hand = [];
    player.stagedCardIds = [];
    player.submittedEvidence = null;
    player.submittedStance = null;
    player.overruledCardIds = [];
    player.isHandRevealed = false;
    if (drawCards(state, player, 5) !== 5) throw new Error('Not enough cards to deal a round.');
  }
  state.statusBanner = `Round ${state.roundNumber}: ${getActivePlayer(state).name}'s turn.`;
  state.phase = PHASE.GATHER;
}

export function toggleStagedEvidence(state, playerId, instanceId) {
  const player = getPlayer(state, playerId);
  if (state.phase === PHASE.GATHER) {
    if (player !== getActivePlayer(state)) throw new Error('Only the active player can stage evidence.');
  } else if (state.phase !== PHASE.DROP || player.submittedEvidence !== null) {
    throw new Error('Evidence cannot be staged at this time.');
  }
  const card = player.hand.find(item => item.instanceId === instanceId);
  if (!card || card.cardClass !== 'Evidence') throw new Error('Select an Evidence card in the active hand.');
  if (player.stagedCardIds.includes(instanceId)) {
    player.stagedCardIds = player.stagedCardIds.filter(id => id !== instanceId);
  } else {
    player.stagedCardIds = player.stagedCardIds.filter(id =>
      player.hand.some(item => item.instanceId === id && item.stance === card.stance));
    player.stagedCardIds.push(instanceId);
  }
  return player.stagedCardIds;
}

export function advanceTurn(state) {
  getActivePlayer(state).isHandRevealed = false;
  do {
    state.turnIndex = (state.turnIndex + 1) % state.players.length;
    const index = state.skippedPlayerIds.indexOf(getActivePlayer(state).id);
    if (index === -1) break;
    state.skippedPlayerIds.splice(index, 1);
  } while (true);
  state.hasPlayedActionThisTurn = false;
  state.statusBanner = `${getActivePlayer(state).name}'s turn.`;
}

export function drawOneAndEndTurn(state) {
  requirePhase(state, PHASE.GATHER);
  if (drawCards(state, getActivePlayer(state), 1) !== 1) {
    throw new Error('The draw deck is exhausted; no card can be drawn.');
  }
  getActivePlayer(state).stagedCardIds = [];
  advanceTurn(state);
}

function resolveEvidence(state, player, instanceIds, allowEmpty) {
  if (!Array.isArray(instanceIds) || new Set(instanceIds).size !== instanceIds.length ||
      (!allowEmpty && instanceIds.length === 0)) throw new Error('Select a valid set of Evidence cards.');
  const cards = instanceIds.map(id => player.hand.find(card => card.instanceId === id));
  if (cards.some(card => !card || card.cardClass !== 'Evidence') ||
      cards.some(card => card.stance !== cards[0].stance)) {
    throw new Error('Submitted cards must be Evidence from the hand with the same stance.');
  }
  if (cards.some(card => card.points > 1 && !state.activeContexts.some(context => context.suit === card.suit))) {
    throw new Error('Context Evidence must match a face-up Context card.');
  }
  return cards;
}

export function beginDrop(state) {
  requirePhase(state, PHASE.GATHER);
  const player = getActivePlayer(state);
  const cards = resolveEvidence(state, player, player.stagedCardIds, false);
  player.submittedEvidence = cards;
  player.submittedStance = cards[0].stance;
  state.phase = PHASE.DROP;
  state.statusBanner = `${player.name} dropped evidence. All players must submit.`;
}

export function submitEvidence(state, playerId, instanceIds) {
  requirePhase(state, PHASE.DROP);
  const player = getPlayer(state, playerId);
  if (player.submittedEvidence !== null) throw new Error('This player has already submitted evidence.');
  const cards = resolveEvidence(state, player, instanceIds, true);
  player.submittedEvidence = cards;
  player.submittedStance = cards.length ? cards[0].stance : null;
  if (state.players.every(item => item.submittedEvidence !== null)) {
    state.phase = PHASE.DEBATE;
    state.statusBanner = 'Discuss and challenge claims before scoring.';
  }
}

export function challengePlayer(state, playerId) {
  requirePhase(state, PHASE.DEBATE);
  getPlayer(state, playerId);
  state.challengedPlayerId = state.challengedPlayerId === playerId ? null : playerId;
}

export function setEvidenceRuling(state, playerId, instanceId, upheld) {
  requirePhase(state, PHASE.DEBATE);
  if (typeof upheld !== 'boolean') throw new Error('A ruling must be upheld or overruled.');
  const player = getPlayer(state, playerId);
  if (!player.submittedEvidence.some(card => card.instanceId === instanceId)) {
    throw new Error('The challenged card was not submitted by this player.');
  }
  player.overruledCardIds = player.overruledCardIds.filter(id => id !== instanceId);
  if (!upheld) player.overruledCardIds.push(instanceId);
}

export function scoreRound(state) {
  requirePhase(state, PHASE.DEBATE);
  state.phase = PHASE.SCORING;
  const totals = state.players.map(player => player.submittedEvidence.reduce(
    (sum, card) => sum + (player.overruledCardIds.includes(card.instanceId) ? 0 : card.points), 0));
  const high = Math.max(...totals);
  const winners = state.players.filter((_, index) => totals[index] === high);
  for (const winner of winners) winner.score += 1;
  state.nextRoundStarter = state.players.indexOf(winners[0]);
  state.statusBanner = `${winners.map(player => player.name).join(' and ')} won the round.`;
  const gameWinners = winners.filter(player => player.score >= state.targetScore);
  if (gameWinners.length) {
    state.phase = PHASE.GAME_OVER;
    state.statusBanner = `${gameWinners.map(player => player.name).join(' and ')} won the game!`;
  }
  return { totals, winners };
}
