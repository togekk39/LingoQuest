import assert from 'node:assert/strict';
import type { TravelExerciseStep } from '../src/travel-content';
import { learningErrorFeedback } from '../src/travel-learning';

// Independent scenario anchors, in main, guided, confirmation and later order.
// Referencias independientes en orden principal, guiado, confirmación y repaso posterior.
const scenarios = [
  {
    person: 'Noah',
    reporter: 'Noah',
    aspect: 'he has been',
    day: 'Wednesday',
    length: 'one day',
    notes: 'notes',
    desk: 'east desk',
    call: 'front desk',
    date: 'Friday morning',
    fault: 'Monday',
    collect: 'studio on Saturday afternoon',
  },
  {
    person: 'Ben',
    reporter: 'Ana',
    aspect: 'she has been',
    day: 'Tuesday',
    length: 'two days',
    notes: 'pass',
    desk: 'front desk',
    call: 'front desk',
    date: 'Tuesday morning',
    fault: 'Thursday',
    collect: 'support desk on Friday afternoon',
  },
  {
    person: 'Ben',
    reporter: 'Ben',
    aspect: 'he has been',
    day: 'Friday',
    length: 'three days',
    notes: 'ticket',
    desk: 'west desk',
    call: 'front desk',
    date: 'Wednesday morning',
    fault: 'Sunday',
    collect: 'east desk on Tuesday afternoon',
  },
  {
    person: 'Ben',
    reporter: 'they',
    aspect: 'they have been',
    day: 'Monday',
    length: 'four days',
    notes: 'notes',
    desk: 'support desk',
    call: 'west desk',
    date: 'Saturday morning',
    fault: 'Tuesday',
    collect: 'west desk on Monday afternoon',
  },
];
export function checkGuidance(steps: TravelExerciseStep[]) {
  for (const step of steps) {
    const { id, hint, exercise: e, situation } = step;
    const stage = step.reviewMissionId
      ? ['main', 'guided', 'confirm', 'later'].indexOf(id.split('-').at(-1)!)
      : 0;
    const row = scenarios[stage];
    assert.ok(row, id);
    assert.ok(hint?.trim() && situation && e.acceptedAnswers[0], id);
    assert.equal(hint, e.feedbackEs, id);
    if (e.communicationOnly)
      assert.equal(
        e.communicationOnly.feedbackEs,
        'La idea se entiende. Prueba ahora con la estructura solicitada. ' + hint,
        id,
      );
    const guidance = [
      hint,
      ...Object.keys(step.errorTargets ?? {}).map(
        (key) => learningErrorFeedback[key as keyof typeof learningErrorFeedback],
      ),
    ].join(' ');
    for (const subject of guidance.match(/\b(?:Ben|Ana|Noah|Aisha|Sam|Luz)\b/g) ?? [])
      assert.ok(situation.includes(subject), id + ' ' + subject);
    const name = id.slice('singapore-'.length).replace(/-(guided|confirm|later)$/, '');
    const model = e.acceptedAnswers[0];
    const expectModel = (...facts: string[]) => {
      for (const fact of facts) assert.ok(model.includes(fact), id + ' ' + fact);
    };
    const expectHint = (...facts: string[]) => {
      for (const fact of facts) assert.ok(hint.includes(fact), id + ' ' + fact);
    };
    switch (name) {
      case 'entry':
        assert.ok(situation.includes(row.person), id);
        expectHint(row.person + ' o he', 'has had', 'for', 'started');
        expectModel('on ' + row.day, 'He has had', 'for ' + row.length);
        break;
      case 'report':
        assert.ok(situation.includes(row.reporter), id);
        expectHint(row.aspect, 'pasado simple');
        assert.ok(
          model
            .toLowerCase()
            .startsWith(
              row.reporter.toLowerCase() + ' ' + row.aspect.slice(row.aspect.indexOf(' ') + 1),
            ),
          id,
        );
        expectModel(stage % 2 ? 'yesterday' : 'last night');
        break;
      case 'fault':
      case 'shutdown': {
        const state = name === 'fault';
        const plural = stage === (state ? 3 : 2);
        const form = (plural ? 'have ' : 'has ') + (state ? 'had' : 'been');
        expectHint(form, state ? 'since' : 'for');
        assert.ok(!hint.includes(plural ? 'has ' : 'have '), id);
        expectModel(
          'The camera' + (plural ? 's ' : ' ') + form,
          state ? 'since ' + row.fault : 'shutting down',
        );
        if (stage)
          assert.ok(situation.toLowerCase().includes(plural ? 'las cámaras' : 'la cámara'), id);
        break;
      }
      case 'check':
        expectHint(stage === 2 ? 'Should Noah' : 'Should I', stage === 2 ? 'his' : 'my');
        expectModel(stage === 2 ? 'Should Noah' : 'Should I', row.notes, row.date);
        assert.ok(situation.includes(stage === 2 ? 'tercera persona' : 'primera persona'), id);
        break;
      case 'correct':
        expectModel('Check in at the ' + row.desk);
        break;
      case 'relay':
        expectHint('Aisha told you', 'Aisha asked you');
        expectModel('Aisha told you', 'your ' + row.notes, 'check in at the ' + row.desk);
        break;
      case 'condition':
      case 'inform':
      case 'message':
        expectModel(row.call, 'if the ' + row.notes, 'missing');
        if (name === 'message') expectModel(row.date);
        if (name !== 'inform') expectModel('Should I call');
        else assert.ok(!model.includes('?'), id);
        break;
      case 'sample':
      case 'ticket':
        if (name === 'ticket') expectModel('a recording sample', row.collect);
        expectModel(
          stage % 2 ? 'upload the file if the recording' : 'upload the sample if the file',
          'is too large?',
        );
        break;
      case 'howLong':
      case 'onset':
        expectHint('How long', 'have', 'you');
        expectModel('How long have you ' + (name === 'onset' ? 'been' : 'had'));
        break;
      case 'quote':
      case 'activity':
        expectHint(name === 'quote' ? 'have had' : 'have been');
        expectModel(name === 'quote' ? 'I have had' : 'I have been');
        break;
      case 'clarify':
        expectHint('Did you');
        expectModel('Did you');
        break;
      case 'frequency':
        expectHint('frecuencia');
        expectModel('How often do you');
        break;
    }
  }
}
