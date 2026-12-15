import { PHASE, advanceTurn, drawCards, getActivePlayer, getPlayer, requirePhase, takeFromDeck } from './state.js';

const TARGETED = new Set(['ACT-Hk', 'ACT-Pk', 'ACT-Rv', 'ACT-St']);
const REACTIONS = new Set(['ACT-Mr', 'ACT-Sd']);

export function declareAction(state, instanceId, { targetPlayerId = null, targetContextIndex = null } = {}) {
  requirePhase(state, PHASE.GATHER);
  if (state.hasPlayedActionThisTurn) throw new Error('Only one Action may be played per turn.');
  const caster = getActivePlayer(state);
  const index = caster.hand.findIndex(card => card.instanceId === instanceId);
  const card = caster.hand[index];
  if (!card || card.cardClass !== 'Action' || REACTIONS.has(card.id)) {
    throw new Error('Select a non-reaction Action card from the active hand.');
  }
  if (!TARGETED.has(card.id) && targetPlayerId !== null) {
    throw new Error('This Action does not accept a player target.');
  }
  if (card.id !== 'ACT-Ch' && targetContextIndex !== null) {
    throw new Error('This Action does not accept a Context target.');
  }
  if (TARGETED.has(card.id)) {
    const target = getPlayer(state, targetPlayerId);
    if (target === caster) throw new Error('An Action must target another player.');
    if (['ACT-Pk', 'ACT-St'].includes(card.id) && target.hand.length === 0) {
      throw new Error('The selected player has no cards.');
    }
  }
  if (card.id === 'ACT-Ch' && (!Number.isInteger(targetContextIndex) ||
      targetContextIndex < 0 || targetContextIndex >= state.activeContexts.length)) {
    throw new Error('Choose a face-up Context card to replace.');
  }
  if (card.id === 'ACT-Sk') {
    targetPlayerId = state.players[(state.turnIndex + 1) % state.players.length].id;
  }
  caster.hand.splice(index, 1);
  state.drawDiscard.push(card);
  state.lockedDiscardIds.push(card.instanceId);
  state.hasPlayedActionThisTurn = true;
  state.pendingAction = {
    card, casterId: caster.id, targetPlayerId, targetContextIndex,
    reacted: false, cancelled: false, mirrored: false
  };
  state.phase = PHASE.REACTION;
  state.statusBanner = `${caster.name} played an Action. Waiting for a reaction.`;
}

export function reactToAction(state, playerId, instanceId) {
  requirePhase(state, PHASE.REACTION);
  const pending = state.pendingAction;
  if (pending.reacted) throw new Error('Only one reaction is allowed per Action.');
  const player = getPlayer(state, playerId);
  if (player.id === pending.casterId) throw new Error('A player cannot react to their own Action.');
  const index = player.hand.findIndex(card => card.instanceId === instanceId);
  const card = player.hand[index];
  if (!card || !REACTIONS.has(card.id)) throw new Error('Select a reaction card from the hand.');
  if (card.id === 'ACT-Mr' && player.id !== pending.targetPlayerId) {
    throw new Error('Mirror can only be played by the targeted player.');
  }
  player.hand.splice(index, 1);
  player.stagedCardIds = player.stagedCardIds.filter(id => id !== instanceId);
  state.drawDiscard.push(card);
  state.lockedDiscardIds.push(card.instanceId);
  pending.reacted = true;
  if (card.id === 'ACT-Sd') {
    pending.cancelled = true;
    state.statusBanner = `${player.name} played Shutdown!`;
  } else {
    pending.mirrored = true;
    if (pending.card.id !== 'ACT-Sk') {
      [pending.casterId, pending.targetPlayerId] = [pending.targetPlayerId, pending.casterId];
    }
    state.statusBanner = `${player.name} played Mirror!`;
  }
}

export function resolveAction(state, { selectedCardId = null } = {}) {
  requirePhase(state, PHASE.REACTION);
  const pending = state.pendingAction;
  const caster = getPlayer(state, pending.casterId);
  const target = pending.targetPlayerId ? getPlayer(state, pending.targetPlayerId) : null;
  let endTurn = false;
  let message = '';

  if (!pending.cancelled) {
    switch (pending.card.id) {
      case 'ACT-Br': {
        state.newsDiscard.push(state.activeNews);
        state.activeNews = takeFromDeck(state, 'newsDeck', 'newsDiscard');
        if (!state.activeNews) throw new Error('No News card is available.');
        break;
      }
      case 'ACT-Ch': {
        const old = state.activeContexts[pending.targetContextIndex];
        state.contextDiscard.push(old);
        const replacement = takeFromDeck(state, 'contextDeck', 'contextDiscard');
        if (!replacement) throw new Error('No Context card is available.');
        state.activeContexts[pending.targetContextIndex] = replacement;
        break;
      }
      case 'ACT-Ex': {
        const context = takeFromDeck(state, 'contextDeck', 'contextDiscard');
        if (context) {
          state.activeContexts.push(context);
        } else {
          const count = drawCards(state, caster, 1);
          message = count ? 'All Context cards are face-up; drew one card instead.' : state.statusBanner;
        }
        break;
      }
      case 'ACT-D2':
        if (drawCards(state, caster, 2) < 2) message = state.statusBanner;
        break;
      case 'ACT-Rs': {
        state.drawDiscard.push(...caster.hand);
        caster.hand = [];
        caster.stagedCardIds = [];
        if (drawCards(state, caster, 5) < 5) message = state.statusBanner;
        break;
      }
      case 'ACT-Hk':
        [caster.hand, target.hand] = [target.hand, caster.hand];
        [caster.isHandRevealed, target.isHandRevealed] = [target.isHandRevealed, caster.isHandRevealed];
        caster.stagedCardIds = [];
        target.stagedCardIds = [];
        break;
      case 'ACT-Pk': {
        if (target.hand.length === 0) {
          message = `${target.name} has no cards to take.`;
          break;
        }
        const index = target.hand.findIndex(card => card.instanceId === selectedCardId);
        if (index < 0) throw new Error('Choose a card from the target hand after reactions.');
        caster.hand.push(target.hand.splice(index, 1)[0]);
        target.stagedCardIds = target.stagedCardIds.filter(id => id !== selectedCardId);
        break;
      }
      case 'ACT-Rv':
        target.isHandRevealed = true;
        break;
      case 'ACT-St': {
        if (target.hand.length === 0) {
          message = `${target.name} has no cards to steal.`;
          break;
        }
        const value = state.random();
        if (!(value >= 0 && value < 1)) throw new Error('Random source must return a number from 0 to less than 1.');
        const stolen = target.hand.splice(Math.floor(value * target.hand.length), 1)[0];
        target.stagedCardIds = target.stagedCardIds.filter(id => id !== stolen.instanceId);
        caster.hand.push(stolen);
        break;
      }
      case 'ACT-Sk': {
        const nextIndex = (state.turnIndex + (pending.mirrored ? 2 : 1)) % state.players.length;
        const skipped = state.players[nextIndex];
        if (skipped === getActivePlayer(state)) {
          endTurn = true;
        } else {
          state.skippedPlayerIds.push(skipped.id);
        }
        break;
      }
      default:
        throw new Error(`Unknown Action: ${pending.card.id}.`);
    }
  }
  state.pendingAction = null;
  state.lockedDiscardIds = [];
  state.phase = PHASE.GATHER;
  if (endTurn) {
    advanceTurn(state);
  } else if (message) {
    state.statusBanner = message;
  } else {
    state.statusBanner = pending.cancelled
      ? 'Action cancelled. Draw a card or drop evidence.'
      : 'Action resolved. Draw a card or drop evidence.';
  }
}
