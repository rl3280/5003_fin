import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PHASE, beginDrop, challengePlayer, createGame, drawOneAndEndTurn,
  scoreRound, setEvidenceRuling, startRound, submitEvidence, toggleStagedEvidence
} from '../js/engine/state.js';
import { declareAction, reactToAction, resolveAction } from '../js/engine/actions.js';
import { chooseBotReaction, evaluateBotTurn, findBestValidSet } from '../js/engine/bot.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const registryHtml = html.split('<section id="card-registry" hidden>')[1].split('</section>')[0];
const templates = [...registryHtml.matchAll(/<article class="card [^"]+" ([^>]+)>/g)].map(match => {
  const dataset = {};
  for (const attr of match[1].matchAll(/data-([\w-]+)="([^"]*)"/g)) {
    const key = attr[1].replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    dataset[key] = attr[2];
  }
  return { dataset };
});
const registry = { querySelectorAll: () => templates };

function game(options) {
  const state = createGame(registry, { random: () => 0.3, ...options });
  startRound(state);
  return state;
}

function give(state, playerIndex, cardId) {
  const piles = [state.drawDeck, state.drawDiscard, ...state.players.map(player => player.hand)];
  for (const pile of piles) {
    const index = pile.findIndex(card => card.id === cardId);
    if (index !== -1) {
      const card = pile.splice(index, 1)[0];
      state.players[playerIndex].hand.push(card);
      return card;
    }
  }
  throw new Error(`Missing test card ${cardId}`);
}

function play(state, cardId, options) {
  const card = give(state, 0, cardId);
  declareAction(state, card.instanceId, options);
  return card;
}

test('hydrates, deals physical copies, and stages only one stance', () => {
  const state = game();
  assert.equal(state.catalog.length, 101);
  assert.equal(new Set(state.catalog.map(card => card.instanceId)).size, 101);
  assert.equal(state.activeNews.cardClass, 'News');
  assert.equal(state.activeContexts.length, 4);
  assert.deepEqual(state.players.map(player => player.hand.length), [5, 5, 5]);
  assert.equal(state.drawDeck.length, 63);
  const real = give(state, 0, 'EVI-byl');
  const fake = give(state, 0, 'EVI-byln');
  toggleStagedEvidence(state, 'human', real.instanceId);
  toggleStagedEvidence(state, 'human', fake.instanceId);
  assert.deepEqual(state.players[0].stagedCardIds, [fake.instanceId]);
  toggleStagedEvidence(state, 'human', fake.instanceId);
  assert.deepEqual(state.players[0].stagedCardIds, []);
  assert.throws(() => toggleStagedEvidence(state, 'bot-1', real.instanceId), /active player/);
});

test('requires debate before scoring and reshuffles complete decks for the next round', () => {
  const state = game();
  const real = give(state, 0, 'EVI-byl');
  const other = give(state, 1, 'EVI-byln');
  toggleStagedEvidence(state, 'human', real.instanceId);
  beginDrop(state);
  assert.throws(() => scoreRound(state), /PEER_CHALLENGE_AND_VOTE/);
  submitEvidence(state, 'bot-1', [other.instanceId]);
  submitEvidence(state, 'bot-2', []);
  challengePlayer(state, 'bot-1');
  setEvidenceRuling(state, 'bot-1', other.instanceId, false);
  const result = scoreRound(state);
  assert.deepEqual(result.totals, [1, 0, 0]);
  assert.equal(state.players[0].score, 1);
  assert.equal(state.phase, PHASE.SCORING);
  const previousNews = state.activeNews.id;
  startRound(state);
  assert.notEqual(state.activeNews.id, previousNews);
  assert.equal(state.roundNumber, 2);
  const drawCards = [...state.drawDeck, ...state.players.flatMap(player => player.hand)];
  assert.equal(drawCards.length, 78);
  assert.equal(new Set(drawCards.map(card => card.instanceId)).size, 78);
  assert.equal(new Set([...state.activeContexts, ...state.contextDeck].map(card => card.id)).size, 8);
});

test('rejects mixed submissions and Context evidence without a matching suit', () => {
  const state = game();
  const real = give(state, 0, 'EVI-byl');
  const fake = give(state, 0, 'EVI-byln');
  state.players[0].stagedCardIds = [real.instanceId, fake.instanceId];
  assert.throws(() => beginDrop(state), /same stance/);
  const unmatched = state.catalog.find(card => card.cardClass === 'Evidence' && card.suit &&
    !state.activeContexts.some(context => context.suit === card.suit));
  give(state, 0, unmatched.id);
  state.players[0].stagedCardIds = [unmatched.instanceId];
  assert.throws(() => beginDrop(state), /face-up Context/);
});

test('table and self Actions mutate the intended decks and preserve turn continuation', () => {
  {
    const state = game();
    const oldNews = state.activeNews;
    const contexts = [...state.activeContexts];
    play(state, 'ACT-Br');
    resolveAction(state);
    assert.notEqual(state.activeNews, oldNews);
    assert.deepEqual(state.activeContexts, contexts);
    assert.equal(state.turnIndex, 0);
    assert.throws(() => play(state, 'ACT-D2'), /one Action/);
    drawOneAndEndTurn(state);
    assert.equal(state.turnIndex, 1);
  }
  {
    const state = game();
    const old = state.activeContexts[0];
    const news = state.activeNews;
    play(state, 'ACT-Ch', { targetContextIndex: 0 });
    resolveAction(state);
    assert.notEqual(state.activeContexts[0], old);
    assert.equal(state.activeNews, news);
  }
  {
    const state = game();
    play(state, 'ACT-Ex');
    resolveAction(state);
    assert.equal(state.activeContexts.length, 5);
  }
  {
    const state = game();
    const card = give(state, 0, 'ACT-D2');
    const before = state.players[0].hand.length;
    declareAction(state, card.instanceId);
    resolveAction(state);
    assert.equal(state.players[0].hand.length, before + 1);
    assert.equal(state.phase, PHASE.GATHER);
    assert.equal(state.turnIndex, 0);
  }
  {
    const state = game();
    play(state, 'ACT-Rs');
    resolveAction(state);
    assert.equal(state.players[0].hand.length, 5);
  }
});

test('targeted Actions exchange, select, reveal, steal, and skip', () => {
  {
    const state = game();
    const card = give(state, 0, 'ACT-Hk');
    state.players[1].isHandRevealed = true;
    const theirs = [...state.players[1].hand];
    declareAction(state, card.instanceId, { targetPlayerId: 'bot-1' });
    const ours = [...state.players[0].hand];
    resolveAction(state);
    assert.deepEqual(state.players[0].hand, theirs);
    assert.deepEqual(state.players[1].hand, ours);
    assert.equal(state.players[0].isHandRevealed, true);
    assert.equal(state.players[1].isHandRevealed, false);
  }
  {
    const state = game();
    play(state, 'ACT-Pk', { targetPlayerId: 'bot-1' });
    assert.throws(() => resolveAction(state), /Choose a card/);
    const selected = state.players[1].hand[0];
    resolveAction(state, { selectedCardId: selected.instanceId });
    assert.ok(state.players[0].hand.includes(selected));
  }
  {
    const state = game();
    play(state, 'ACT-Rv', { targetPlayerId: 'bot-1' });
    resolveAction(state);
    assert.equal(state.players[1].isHandRevealed, true);
  }
  {
    const state = game();
    play(state, 'ACT-St', { targetPlayerId: 'bot-1' });
    const before = state.players[1].hand.length;
    resolveAction(state);
    assert.equal(state.players[1].hand.length, before - 1);
  }
  {
    const state = game();
    play(state, 'ACT-Sk');
    resolveAction(state);
    drawOneAndEndTurn(state);
    assert.equal(state.turnIndex, 2);
  }
});

test('one-step Shutdown and Mirror reactions cancel or reverse targeted Actions', () => {
  {
    const state = game();
    play(state, 'ACT-D2');
    const shutdown = give(state, 1, 'ACT-Sd');
    const before = state.players[0].hand.length;
    reactToAction(state, 'bot-1', shutdown.instanceId);
    assert.throws(() => reactToAction(state, 'bot-1', shutdown.instanceId), /one reaction/);
    resolveAction(state);
    assert.equal(state.players[0].hand.length, before);
    assert.equal(state.turnIndex, 0);
  }
  {
    const state = game();
    play(state, 'ACT-St', { targetPlayerId: 'bot-1' });
    const mirror = give(state, 1, 'ACT-Mr');
    const before = state.players[0].hand.length;
    reactToAction(state, 'bot-1', mirror.instanceId);
    resolveAction(state);
    assert.equal(state.players[0].hand.length, before - 1);
    assert.equal(state.turnIndex, 0);
  }
  {
    const state = game({ botCount: 1 });
    play(state, 'ACT-Sk');
    const mirror = give(state, 1, 'ACT-Mr');
    reactToAction(state, 'bot-1', mirror.instanceId);
    resolveAction(state);
    assert.equal(state.turnIndex, 1);
  }
});

test('unavailable targets and locked discards do not corrupt resolution', () => {
  const state = game();
  const action = give(state, 0, 'ACT-D2');
  assert.throws(() => declareAction(state, action.instanceId, { targetPlayerId: 'bot-1' }), /does not accept/);
  declareAction(state, action.instanceId);
  state.drawDeck = [];
  state.drawDiscard = [action];
  resolveAction(state);
  assert.equal(state.players[0].hand.some(card => card.instanceId === action.instanceId), false);
  assert.match(state.statusBanner, /exhausted/);
});

test('exhausted Context deck draws instead and reflected Skip goes to the following player', () => {
  {
    const state = game();
    state.activeContexts.push(...state.contextDeck.splice(0));
    const action = give(state, 0, 'ACT-Ex');
    const before = state.players[0].hand.length;
    declareAction(state, action.instanceId);
    resolveAction(state);
    assert.equal(state.activeContexts.length, 8);
    assert.equal(state.players[0].hand.length, before);
    assert.match(state.statusBanner, /drew one card instead/);
  }
  {
    const state = game();
    play(state, 'ACT-Sk');
    const mirror = give(state, 1, 'ACT-Mr');
    reactToAction(state, 'bot-1', mirror.instanceId);
    resolveAction(state);
    drawOneAndEndTurn(state);
    assert.equal(state.turnIndex, 1);
    drawOneAndEndTurn(state);
    assert.equal(state.turnIndex, 0);
  }
});

test('awards tied winners and reaches game over at the target score', () => {
  const state = game({ targetScore: 1 });
  const first = give(state, 0, 'EVI-byl');
  const second = give(state, 1, 'EVI-byln');
  toggleStagedEvidence(state, 'human', first.instanceId);
  beginDrop(state);
  submitEvidence(state, 'bot-1', [second.instanceId]);
  submitEvidence(state, 'bot-2', []);
  const result = scoreRound(state);
  assert.equal(result.winners.length, 2);
  assert.deepEqual(state.players.map(player => player.score), [1, 1, 0]);
  assert.equal(state.phase, PHASE.GAME_OVER);
  assert.throws(() => startRound(state), /only start at boot or after scoring/);
});

test('a human can stage and submit evidence after a bot drops', () => {
  const state = game();
  const botCard = give(state, 1, 'EVI-byl');
  const humanCard = give(state, 0, 'EVI-byln');
  state.turnIndex = 1;
  state.players[1].stagedCardIds = [botCard.instanceId];
  beginDrop(state);
  toggleStagedEvidence(state, 'human', humanCard.instanceId);
  submitEvidence(state, 'human', [humanCard.instanceId]);
  assert.throws(() => toggleStagedEvidence(state, 'human', humanCard.instanceId), /cannot be staged/);
  submitEvidence(state, 'bot-2', []);
  assert.equal(state.phase, PHASE.DEBATE);
});

test('bots evaluate only matching News features and Context suits, and reconsider after board changes', () => {
  const state = game();
  state.activeNews = state.catalog.find(card => card.id === 'NWS-alspt');
  state.activeContexts = [state.catalog.find(card => card.id === 'CTX-AD')];
  const hand = ['EVI-ALCP', 'EVI-byl', 'EVI-AD-fk', 'EVI-MR-real']
    .map(id => state.catalog.find(card => card.id === id));
  let best = findBestValidSet(hand, state);
  assert.deepEqual(best.cards.map(card => card.id), ['EVI-ALCP', 'EVI-AD-fk']);
  assert.equal(best.points, 3);
  state.activeContexts = [state.catalog.find(card => card.id === 'CTX-MR')];
  best = findBestValidSet(hand, state);
  assert.deepEqual(best.cards.map(card => card.id), ['EVI-byl', 'EVI-MR-real']);
  assert.equal(best.points, 4);
});

test('bots use eligible Actions and react only to the current Action', () => {
  const state = game();
  const bot = state.players[1];
  bot.hand = [state.catalog.find(card => card.id === 'ACT-D2')];
  assert.equal(evaluateBotTurn(bot, state).type, 'action');
  state.hasPlayedActionThisTurn = true;
  assert.equal(evaluateBotTurn(bot, state).type, 'draw');
  state.hasPlayedActionThisTurn = false;
  play(state, 'ACT-Hk', { targetPlayerId: 'bot-1' });
  const mirror = give(state, 1, 'ACT-Mr');
  assert.deepEqual(chooseBotReaction(state), { playerId: 'bot-1', instanceId: mirror.instanceId });
});
