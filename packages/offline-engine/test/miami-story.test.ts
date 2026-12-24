import assert from 'node:assert/strict';
import test from 'node:test';
import { miamiChapter } from '../../../content/source/miami-missions';
import { miamiAdventure, miamiHongKongInvitation } from '../../../content/source/miami-story';
import { emptyStory, readStory, updateStory, type StoryContext } from '../src/story';

test('Miami presents the saved Lisbon postcard, with a copy available on direct entry', () => {
  const state = emptyStory(miamiAdventure);
  const context: StoryContext = { completedMissions: [], clearedMissions: [] };
  const hotspots = () => readStory(miamiAdventure, state, context).hotspots.map(({ id }) => id);

  assert.ok(hotspots().includes('miami-lisbon-postcard-copy-open'));
  assert.ok(!hotspots().includes('miami-lisbon-postcard-open'));
  state.inventory['lisbon-miami-postcard'] = { used: false };
  state.events['lisbon-miami-postcard-read'] = true;
  assert.ok(hotspots().includes('miami-lisbon-postcard-open'));
  assert.ok(!hotspots().includes('miami-lisbon-postcard-copy-open'));
  updateStory(miamiAdventure, state, context, {
    action: 'interact',
    hotspotId: 'miami-lisbon-postcard-open',
    turn: state.turn,
  });
  assert.equal(readStory(miamiAdventure, state, context).dialogue?.id, 'miami-lisbon-postcard');
  assert.equal(state.events['lisbon-miami-postcard-read'], true);
});

test('the five Miami encounters unlock in order and the invitation settles the final reward once', () => {
  const state = emptyStory(miamiAdventure);
  const completed: string[] = [];
  const context: StoryContext = { completedMissions: completed, clearedMissions: [] };
  for (const mission of miamiChapter.missions) {
    assert.equal(state.sceneId, `${mission.id}-scene`);
    updateStory(miamiAdventure, state, context, {
      action: 'interact',
      turn: state.turn,
      hotspotId: `${mission.id}-open`,
    });
    updateStory(miamiAdventure, state, context, {
      action: 'choose',
      turn: state.turn,
      choiceId: `${mission.id}-start`,
    });
    const finish = { action: 'finishEncounter', turn: state.turn };
    updateStory(miamiAdventure, state, context, finish);
    assert.equal(state.encounterId, mission.id);
    completed.push(mission.id);
    updateStory(miamiAdventure, state, { ...context, readyEncounterId: mission.id }, finish);
    assert.equal(state.dialogueId, `${mission.id}-finished`);
    updateStory(miamiAdventure, state, context, {
      action: 'choose',
      turn: state.turn,
      choiceId: `${mission.id}-continue`,
    });
  }

  assert.equal(state.dialogueId, 'miami-hong-kong-invite');
  assert.ok(state.inventory['miami-meetup-note']);
  assert.ok(state.inventory['miami-photo-note']);
  assert.equal(state.inventory[miamiHongKongInvitation.itemId], undefined);
  assert.equal(state.quests['miami-transfer-quest'].status, 'active');
  const save = {
    action: 'choose',
    turn: state.turn,
    choiceId: 'miami-save-hong-kong-invite',
  };
  updateStory(miamiAdventure, state, context, save);
  assert.equal(state.quests['miami-transfer-quest'].status, 'completed');
  assert.equal(state.events[miamiHongKongInvitation.eventId], true);
  assert.deepEqual(state.inventory['miami-exchange-badge'], { used: false });
  assert.deepEqual(state.inventory[miamiHongKongInvitation.itemId], { used: false });
  const after = structuredClone(state);
  updateStory(miamiAdventure, state, context, save);
  assert.deepEqual(state, after);
});
