export function findBestValidSet(hand, state) {
  const activeSuits = new Set(state.activeContexts.map(card => card.suit));
  const features = new Set(state.activeNews.feature.split(',').filter(Boolean));
  const eligible = hand.filter(card => card.cardClass === 'Evidence' &&
    (card.points === 1 ? features.has(card.feature) : activeSuits.has(card.suit)));
  const real = eligible.filter(card => card.stance === true);
  const fake = eligible.filter(card => card.stance === false);
  const points = cards => cards.reduce((sum, card) => sum + card.points, 0);
  return points(real) >= points(fake)
    ? { stance: true, cards: real, points: points(real) }
    : { stance: false, cards: fake, points: points(fake) };
}

export function evaluateBotTurn(bot, state) {
  const best = findBestValidSet(bot.hand, state);
  const card = id => bot.hand.find(item => item.id === id);
  const opponents = state.players.filter(player => player.id !== bot.id);
  const leader = [...opponents].sort((a, b) => b.score - a.score || b.hand.length - a.hand.length)[0];
  const withCards = [...opponents].filter(player => player.hand.length > 0)
    .sort((a, b) => b.score - a.score || b.hand.length - a.hand.length)[0];
  const largest = [...opponents].sort((a, b) => b.hand.length - a.hand.length)[0];
  const action = (id, options = {}) => ({ type: 'action', instanceId: card(id).instanceId, options });

  if (!state.hasPlayedActionThisTurn) {
    if (best.points === 0 && card('ACT-Br')) return action('ACT-Br');
    if (best.points < 2 && card('ACT-Rs')) return action('ACT-Rs');
    if (card('ACT-D2')) return action('ACT-D2');
    if (card('ACT-Ex')) return action('ACT-Ex');
    if (best.points < 3 && card('ACT-Hk') && largest.hand.length >= 5) {
      return action('ACT-Hk', { targetPlayerId: largest.id });
    }
    if (withCards && card('ACT-Pk')) return action('ACT-Pk', { targetPlayerId: withCards.id });
    if (withCards && card('ACT-St')) return action('ACT-St', { targetPlayerId: withCards.id });
    if (card('ACT-Ch')) {
      const missing = bot.hand.find(item => item.cardClass === 'Evidence' && item.suit &&
        !state.activeContexts.some(context => context.suit === item.suit));
      const replaceIndex = state.activeContexts.findIndex(context =>
        !bot.hand.some(item => item.cardClass === 'Evidence' && item.suit === context.suit));
      if (missing && replaceIndex !== -1) return action('ACT-Ch', { targetContextIndex: replaceIndex });
    }
    if (card('ACT-Rv')) return action('ACT-Rv', { targetPlayerId: leader.id });
    if (card('ACT-Sk')) return action('ACT-Sk');
  }
  if (best.points >= 4 || (best.points >= 2 && bot.hand.length >= 7)) {
    return { type: 'drop', cards: best.cards };
  }
  return { type: 'draw' };
}

export function chooseBotReaction(state) {
  const pending = state.pendingAction;
  const candidates = state.players.filter(player => player.isBot && player.id !== pending.casterId);
  const threatened = ['ACT-Hk', 'ACT-Pk', 'ACT-St'].includes(pending.card.id);
  const targetedBot = candidates.find(player => player.id === pending.targetPlayerId);
  const mirror = targetedBot && targetedBot.hand.find(card => card.id === 'ACT-Mr');
  if (mirror && (threatened || state.random() < 0.5)) {
    return { playerId: targetedBot.id, instanceId: mirror.instanceId };
  }
  for (const player of candidates) {
    const shutdown = player.hand.find(card => card.id === 'ACT-Sd');
    if (shutdown && (threatened || state.random() < 0.5)) {
      return { playerId: player.id, instanceId: shutdown.instanceId };
    }
  }
  return null;
}

export function chooseCardToTake(target) {
  return [...target.hand].sort((a, b) => b.points - a.points)[0] || null;
}
