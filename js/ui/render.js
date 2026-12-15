import {
  PHASE, beginDrop, challengePlayer, createGame, drawOneAndEndTurn, getActivePlayer,
  getPlayer, scoreRound, setEvidenceRuling, startRound, submitEvidence, toggleStagedEvidence
} from '../engine/state.js';
import { declareAction, reactToAction, resolveAction } from '../engine/actions.js';
import { chooseBotReaction, chooseCardToTake, evaluateBotTurn, findBestValidSet } from '../engine/bot.js';

const TARGETED = new Set(['ACT-Hk', 'ACT-Pk', 'ACT-Rv', 'ACT-St']);
const REACTIONS = new Set(['ACT-Mr', 'ACT-Sd']);

export function mountGame(root, { random = Math.random, botDelay = 750, reactionDelay = 4000 } = {}) {
  const state = createGame(root.querySelector('#card-registry'), { random });
  const news = root.querySelector('#active-news');
  const contexts = root.querySelector('#active-contexts');
  const hand = root.querySelector('#player-hand');
  const handPages = root.querySelector('#hand-pages');
  const opponents = root.querySelector('#opponents');
  const actions = root.querySelector('#actions');
  const panel = root.querySelector('#detail-panel');
  const playerZone = root.querySelector('.player-zone');
  const status = root.querySelector('#status');
  let selectedActionId = null;
  let targetPlayerId = null;
  let targetContextIndex = null;
  let feedback = '';
  let timer = null;
  let reactionStarted = false;
  let waitingForHuman = false;
  let choosingCard = false;
  let reactionNotice = '';
  let handPage = 0;

  function button(label, handler, disabled = false) {
    const element = document.createElement('button');
    element.type = 'button';
    element.textContent = label;
    element.disabled = disabled;
    if (handler) element.addEventListener('click', () => perform(handler));
    return element;
  }

  function cardText(card) {
    return card.templateEl.querySelector('.observation, .evdnce, .balloon, .title, .cntxt').textContent.trim();
  }

  function cardName(card) {
    return card.templateEl.querySelector('.balloon')?.textContent.trim() || cardText(card);
  }

  function describeCard(card) {
    return card.cardClass === 'Evidence'
      ? `${card.stance ? 'REAL' : 'FAKE'} +${card.points}: ${cardText(card)}`
      : cardText(card);
  }

  function clearSelection() {
    selectedActionId = null;
    targetPlayerId = null;
    targetContextIndex = null;
  }

  function selectedAction() {
    return state.players[0].hand.find(card => card.instanceId === selectedActionId);
  }

  function humanCanStage() {
    return (state.phase === PHASE.GATHER && getActivePlayer(state).id === 'human') ||
      (state.phase === PHASE.DROP && state.players[0].submittedEvidence === null);
  }

  function interactive(element, handler) {
    element.tabIndex = 0;
    element.setAttribute('role', 'button');
    element.addEventListener('click', () => perform(handler));
    element.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        perform(handler);
      }
    });
  }

  function cloneCard(card) {
    const element = card.templateEl.cloneNode(true);
    element.removeAttribute('data-card-id');
    element.tabIndex = 0;
    return element;
  }

  function renderTable() {
    news.replaceChildren(cloneCard(state.activeNews));
    contexts.replaceChildren();
    const action = selectedAction();
    state.activeContexts.forEach((card, index) => {
      const element = cloneCard(card);
      if (state.phase === PHASE.GATHER && getActivePlayer(state).id === 'human' && action?.id === 'ACT-Ch') {
        interactive(element, () => { targetContextIndex = index; });
        element.setAttribute('aria-pressed', String(targetContextIndex === index));
        element.classList.toggle('is-target', targetContextIndex === index);
      }
      contexts.append(element);
    });
    opponents.replaceChildren();
    state.players.slice(1).forEach(player => {
      const targetable = state.phase === PHASE.GATHER && getActivePlayer(state).id === 'human' &&
        action && TARGETED.has(action.id);
      const element = button(`${player.name}: ${player.score} pts, ${player.hand.length} cards`,
        targetable ? () => { targetPlayerId = player.id; } : null, !targetable);
      element.classList.add('opponent');
      if (targetable) element.setAttribute('aria-pressed', String(targetPlayerId === player.id));
      element.classList.toggle('is-target', targetPlayerId === player.id);
      opponents.append(element);
    });
  }

  function renderHand() {
    hand.replaceChildren();
    handPages.replaceChildren();
    const player = state.players[0];
    const pageSize = window.matchMedia('(max-width: 750px)').matches ? 3 : 7;
    const pageCount = Math.max(1, Math.ceil(player.hand.length / pageSize));
    handPage = Math.min(handPage, pageCount - 1);
    if (pageCount > 1) {
      const label = document.createElement('span');
      label.textContent = `${handPage + 1} / ${pageCount}`;
      handPages.append(
        button('Previous cards', () => { handPage -= 1; }, handPage === 0),
        label,
        button('Next cards', () => { handPage += 1; }, handPage === pageCount - 1)
      );
    }
    player.hand.slice(handPage * pageSize, (handPage + 1) * pageSize).forEach(card => {
      const element = cloneCard(card);
      const canChooseAction = state.phase === PHASE.GATHER && getActivePlayer(state).id === 'human' &&
        card.cardClass === 'Action' && !REACTIONS.has(card.id) && !state.hasPlayedActionThisTurn;
      if (humanCanStage() && card.cardClass === 'Evidence') {
        interactive(element, () => toggleStagedEvidence(state, 'human', card.instanceId));
        const selected = player.stagedCardIds.includes(card.instanceId);
        element.classList.toggle('is-selected', selected);
        element.setAttribute('aria-pressed', String(selected));
      } else if (canChooseAction) {
        interactive(element, () => {
          const wasSelected = selectedActionId === card.instanceId;
          clearSelection();
          if (!wasSelected) selectedActionId = card.instanceId;
        });
        const selected = selectedActionId === card.instanceId;
        element.classList.toggle('is-action-selected', selected);
        element.setAttribute('aria-pressed', String(selected));
      }
      element.dataset.instanceId = card.instanceId;
      hand.append(element);
    });
  }

  function renderControls() {
    actions.replaceChildren();
    const human = state.players[0];
    if (state.phase === PHASE.GATHER) {
      const isTurn = getActivePlayer(state).id === human.id;
      const selected = selectedAction();
      const ready = selected && (!TARGETED.has(selected.id) || targetPlayerId) &&
        (selected.id !== 'ACT-Ch' || targetContextIndex !== null);
      actions.append(
        button('Play Action', () => {
          declareAction(state, selected.instanceId, { targetPlayerId, targetContextIndex });
          clearSelection();
        }, !isTurn || !ready || state.hasPlayedActionThisTurn),
        button('Draw 1 Card', () => { drawOneAndEndTurn(state); clearSelection(); }, !isTurn),
        button('Drop Evidence!', () => { beginDrop(state); clearSelection(); }, !isTurn || !human.stagedCardIds.length)
      );
    } else if (state.phase === PHASE.REACTION && waitingForHuman) {
      const mirror = human.hand.find(card => card.id === 'ACT-Mr');
      const shutdown = human.hand.find(card => card.id === 'ACT-Sd');
      if (mirror && state.pendingAction.targetPlayerId === human.id) {
        actions.append(button('Play Mirror!', () => {
          reactToAction(state, human.id, mirror.instanceId);
          finishReaction();
        }));
      }
      if (shutdown) {
        actions.append(button('Play Shutdown!', () => {
          reactToAction(state, human.id, shutdown.instanceId);
          finishReaction();
        }));
      }
      actions.append(button('Let it resolve', finishReaction));
    } else if (state.phase === PHASE.DROP && human.submittedEvidence === null) {
      actions.append(button('Submit Evidence', () => submitEvidence(state, human.id, human.stagedCardIds)));
    } else if (state.phase === PHASE.DEBATE) {
      actions.append(button('Confirm & Score Round', () => scoreRound(state)));
    } else if (state.phase === PHASE.SCORING) {
      actions.append(button('Next Round', () => { startRound(state); clearSelection(); handPage = 0; }));
    } else if (state.phase === PHASE.GAME_OVER) {
      actions.append(button('New Game', () => location.reload()));
    }
  }

  function renderShowdown() {
    const title = document.createElement('h2');
    title.textContent = state.phase === PHASE.DEBATE ? 'Classroom challenge and vote' : 'Evidence submissions';
    panel.append(title);
    const trays = document.createElement('div');
    trays.className = 'showdown-trays';
    for (const player of state.players) {
      const tray = document.createElement('section');
      tray.className = 'showdown-tray';
      tray.classList.toggle('is-challenged', state.challengedPlayerId === player.id);
      const heading = document.createElement('h3');
      const total = (player.submittedEvidence || []).reduce((sum, card) =>
        sum + (player.overruledCardIds.includes(card.instanceId) ? 0 : card.points), 0);
      heading.textContent = `${player.name}: ${total} pts`;
      tray.append(heading);
      if (player.submittedEvidence === null) {
        const waiting = document.createElement('p');
        waiting.textContent = 'Choosing evidence...';
        tray.append(waiting);
      } else {
        if (state.phase === PHASE.DEBATE && player.submittedEvidence.length) {
          const challenge = button('Challenge Claim', () => challengePlayer(state, player.id));
          challenge.setAttribute('aria-pressed', String(state.challengedPlayerId === player.id));
          tray.append(challenge);
        }
        if (!player.submittedEvidence.length) {
          const empty = document.createElement('p');
          empty.textContent = 'No evidence submitted.';
          tray.append(empty);
        }
        for (const card of player.submittedEvidence) {
          const claim = document.createElement('div');
          claim.className = 'submitted-claim';
          const description = document.createElement('div');
          const text = document.createElement('p');
          text.textContent = describeCard(card);
          description.append(text);
          const rationale = card.templateEl.querySelector('.detail2')?.textContent.trim() ||
            card.templateEl.querySelector('.advice')?.textContent.trim();
          if (rationale) {
            const details = document.createElement('details');
            const summary = document.createElement('summary');
            summary.textContent = 'Read rationale';
            const detail = document.createElement('p');
            detail.className = 'claim-rationale';
            detail.textContent = rationale;
            details.append(summary, detail);
            description.append(details);
          }
          claim.append(description);
          if (state.phase === PHASE.DEBATE) {
            const upheld = !player.overruledCardIds.includes(card.instanceId);
            const ruling = button(upheld ? 'Upheld' : 'Overruled (0 pts)',
              () => setEvidenceRuling(state, player.id, card.instanceId, !upheld),
              state.challengedPlayerId !== player.id);
            ruling.setAttribute('aria-label', `${upheld ? 'Overrule' : 'Uphold'} ${cardText(card)}`);
            claim.append(ruling);
          }
          tray.append(claim);
        }
      }
      trays.append(tray);
    }
    panel.append(trays);
  }

  function renderPanel() {
    panel.replaceChildren();
    let visible = false;
    root.classList.toggle('has-showdown',
      [PHASE.DROP, PHASE.DEBATE, PHASE.SCORING, PHASE.GAME_OVER].includes(state.phase));
    if ([PHASE.DROP, PHASE.DEBATE, PHASE.SCORING, PHASE.GAME_OVER].includes(state.phase)) {
      visible = true;
      renderShowdown();
    } else if (choosingCard) {
      visible = true;
      const heading = document.createElement('h2');
      heading.textContent = `Take Your Pick: choose a card from ${getPlayer(state, state.pendingAction.targetPlayerId).name}`;
      panel.append(heading);
      const choices = document.createElement('div');
      choices.className = 'pick-choices';
      for (const card of getPlayer(state, state.pendingAction.targetPlayerId).hand) {
        choices.append(button(describeCard(card), () => {
          resolveAction(state, { selectedCardId: card.instanceId });
          choosingCard = false;
          reactionStarted = false;
          if (reactionNotice) state.statusBanner = `${reactionNotice} ${state.statusBanner}`;
        }));
      }
      panel.append(choices);
    } else {
      const revealed = state.players.filter(player => player.isBot && player.isHandRevealed);
      if (revealed.length) {
        visible = true;
        const heading = document.createElement('h2');
        heading.textContent = 'Revealed hands';
        panel.append(heading);
        for (const player of revealed) {
          const text = document.createElement('p');
          text.textContent = `${player.name}: ${player.hand.map(describeCard).join(' | ') || 'No cards'}`;
          panel.append(text);
        }
      }
    }
    panel.hidden = !visible;
    playerZone.classList.toggle('has-panel', visible);
  }

  function render() {
    const focusedId = document.activeElement?.dataset.instanceId;
    root.querySelector('#round-label').textContent =
      `Round ${state.roundNumber} | You: ${state.players[0].score} / ${state.targetScore}`;
    root.querySelector('#turn-heading').textContent =
      state.phase === PHASE.GATHER ? `${getActivePlayer(state).name}'s turn` :
        state.phase === PHASE.GAME_OVER ? 'Game over' : 'Round in progress';
    let message = state.statusBanner;
    const action = selectedAction();
    if (state.phase === PHASE.GATHER && action && TARGETED.has(action.id) && !targetPlayerId) {
      message = `${cardName(action)}: choose a Sheep Bot.`;
    } else if (state.phase === PHASE.GATHER && action?.id === 'ACT-Ch' && targetContextIndex === null) {
      message = 'Changing Evidence: choose a Context card.';
    } else if (state.phase === PHASE.DROP && state.players[0].submittedEvidence === null) {
      message = 'Select your same-stance evidence, then submit. You may submit none.';
    } else if (waitingForHuman) {
      message = `${getActivePlayer(state).name} played ${cardName(state.pendingAction.card)}. React now or let it resolve.`;
    } else if (state.phase === PHASE.REACTION && !choosingCard) {
      message = `${getActivePlayer(state).name} played ${cardName(state.pendingAction.card)}.`;
    }
    status.textContent = feedback || message;
    renderTable();
    renderHand();
    renderControls();
    renderPanel();
    if (focusedId) {
      const previous = [...hand.querySelectorAll('[data-instance-id]')]
        .find(element => element.dataset.instanceId === focusedId);
      if (previous) previous.focus({ preventScroll: true });
    }
  }

  function finishReaction() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    waitingForHuman = false;
    if (!state.pendingAction.reacted) {
      const reaction = chooseBotReaction(state);
      if (reaction) reactToAction(state, reaction.playerId, reaction.instanceId);
    }
    reactionNotice = state.pendingAction.reacted ? state.statusBanner : '';
    const pending = state.pendingAction;
    if (!pending.cancelled && pending.card.id === 'ACT-Pk') {
      const target = getPlayer(state, pending.targetPlayerId);
      if (target.hand.length && pending.casterId === 'human') {
        choosingCard = true;
        state.statusBanner = 'Choose a card from the revealed hand.';
        return;
      }
      const choice = chooseCardToTake(target);
      resolveAction(state, { selectedCardId: choice?.instanceId || null });
    } else {
      resolveAction(state);
    }
    reactionStarted = false;
    if (reactionNotice) state.statusBanner = `${reactionNotice} ${state.statusBanner}`;
  }

  function schedule() {
    if (state.phase === PHASE.DROP) {
      for (const bot of state.players.filter(player => player.isBot && player.submittedEvidence === null)) {
        submitEvidence(state, bot.id, findBestValidSet(bot.hand, state).cards.map(card => card.instanceId));
      }
      render();
    }
    if (state.phase === PHASE.REACTION && !reactionStarted) {
      reactionStarted = true;
      const human = state.players[0];
      const pending = state.pendingAction;
      waitingForHuman = pending.casterId !== human.id &&
        human.hand.some(card => card.id === 'ACT-Sd' ||
          (card.id === 'ACT-Mr' && pending.targetPlayerId === human.id));
      render();
      timer = setTimeout(() => perform(finishReaction), waitingForHuman ? reactionDelay : botDelay);
    } else if (state.phase === PHASE.GATHER && getActivePlayer(state).isBot && timer === null) {
      timer = setTimeout(() => {
        timer = null;
        perform(() => {
          const bot = getActivePlayer(state);
          const decision = evaluateBotTurn(bot, state);
          if (decision.type === 'action') {
            declareAction(state, decision.instanceId, decision.options);
          } else if (decision.type === 'drop') {
            bot.stagedCardIds = decision.cards.map(card => card.instanceId);
            beginDrop(state);
          } else {
            drawOneAndEndTurn(state);
            state.statusBanner = `${bot.name} drew a card. ${state.statusBanner}`;
          }
        });
      }, botDelay);
    }
  }

  function perform(operation) {
    feedback = '';
    try {
      operation();
      render();
      schedule();
    } catch (error) {
      feedback = error instanceof Error ? error.message : String(error);
      console.error('Game action failed:', error);
      render();
    }
  }

  startRound(state);
  render();
  schedule();
  window.addEventListener('resize', render);
  return { state, render, schedule };
}
