import assert from 'node:assert/strict';
import test from 'node:test';
import { hongKongChapter } from '../../../content/source/hong-kong-missions';
import { hongKongAdventure } from '../../../content/source/hong-kong-story';
import { emptyStory, readStory, updateStory, type StoryContext } from '../src/story';
import { hongKongTorontoHandoff, miamiHongKongHandoff, route } from '../src/travel-route';

test('Hong Kong presents a copy on direct entry and keeps the received Miami invitation', () => {
  const state = emptyStory(hongKongAdventure);
  const context: StoryContext = { completedMissions: [], clearedMissions: [] };
  const hotspots = () => readStory(hongKongAdventure, state, context).hotspots.map(({ id }) => id);
  assert.ok(hotspots().includes('hong-kong-miami-invitation-copy'));
  assert.ok(!hotspots().includes('hong-kong-miami-invitation-open'));

  const { postcardId, readEvent } = miamiHongKongHandoff;
  state.inventory[postcardId] = { used: false };
  state.events[readEvent] = true;
  assert.ok(hotspots().includes('hong-kong-miami-invitation-open'));
  assert.ok(!hotspots().includes('hong-kong-miami-invitation-copy'));
  updateStory(hongKongAdventure, state, context, {
    action: 'interact',
    hotspotId: 'hong-kong-miami-invitation-open',
    turn: state.turn,
  });
  assert.equal(
    readStory(hongKongAdventure, state, context).dialogue?.id,
    'hong-kong-miami-invitation',
  );
  assert.deepEqual(state.inventory[postcardId], { used: false });
  assert.equal(state.events[readEvent], true);
});

test('the Toronto invitation completes the final quest once and points to the existing card', () => {
  const state = emptyStory(hongKongAdventure);
  const completedMissions: string[] = [];
  const context: StoryContext = { completedMissions, clearedMissions: [] };
  for (const mission of hongKongChapter.missions) {
    assert.equal(state.sceneId, `${mission.id}-scene`);
    updateStory(hongKongAdventure, state, context, {
      action: 'interact',
      turn: state.turn,
      hotspotId: `${mission.id}-open`,
    });
    updateStory(hongKongAdventure, state, context, {
      action: 'choose',
      turn: state.turn,
      choiceId: `${mission.id}-start`,
    });
    const finish = { action: 'finishEncounter', turn: state.turn };
    updateStory(hongKongAdventure, state, context, finish);
    assert.equal(state.encounterId, mission.id);
    completedMissions.push(mission.id);
    updateStory(hongKongAdventure, state, { ...context, readyEncounterId: mission.id }, finish);
    assert.equal(state.dialogueId, `${mission.id}-finished`);
    updateStory(hongKongAdventure, state, context, {
      action: 'choose',
      turn: state.turn,
      choiceId: `${mission.id}-continue`,
    });
  }

  const { destinationId, postcardId, readEvent } = hongKongTorontoHandoff;
  assert.equal(state.dialogueId, 'hong-kong-toronto-invite');
  assert.equal(state.inventory[postcardId], undefined);
  assert.equal(state.quests['hong-kong-volunteer-quest'].status, 'active');
  const save = { action: 'choose', turn: state.turn, choiceId: 'hong-kong-toronto-save' };
  updateStory(hongKongAdventure, state, context, save);
  assert.equal(state.quests['hong-kong-volunteer-quest'].status, 'completed');
  assert.deepEqual(state.inventory[postcardId], { used: false });
  assert.equal(state.events[readEvent], true);
  assert.equal(route.find(({ id }) => id === destinationId)?.name, 'Toronto');
  const after = structuredClone(state);
  updateStory(hongKongAdventure, state, context, save);
  assert.deepEqual(state, after);

  updateStory(hongKongAdventure, state, context, {
    action: 'interact',
    hotspotId: 'hong-kong-toronto-open',
    turn: state.turn,
  });
  assert.equal(
    readStory(hongKongAdventure, state, context).dialogue?.choices.some(
      ({ id }) => id === 'hong-kong-toronto-save',
    ),
    false,
  );
  assert.deepEqual(state.inventory, after.inventory);
});
