import React, { useState } from 'react';
import type { BriefingState, BriefingTurn } from '@lingoquest/course-pack';
import { clockLabel } from '@lingoquest/contracts';
import { JournalLeaf } from '../Journal';
import { Label } from '../ui';
import { Action } from '../features/FeatureUI';

export function BriefingNotes({
  state,
  turn,
  onSwitch,
}: {
  state: BriefingState;
  turn?: BriefingTurn;
  onSwitch?: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const { current, known, guide, relay, audiences } = state;
  const practiceBrief =
    state.snapshot && (turn === 'people' || turn === 'coordinator' || turn === 'write');
  const pending = [
    known.sam === undefined && 'Sam',
    known.luz === undefined && 'Luz',
    !guide && 'guía',
  ].filter(Boolean);
  const second = turn === 'people' ? 'coordinator' : 'people';
  const choosing =
    (turn === 'people' || turn === 'coordinator') && !audiences.coordinator && !audiences.people;
  const delivered = state.final ?? state.clarification ?? state.correction;
  return (
    <JournalLeaf compact kind="notebook" testID="briefing-notes" style={{ gap: 5 }}>
      <Action journal secondary onPress={() => setOpen(!open)}>
        {(open ? 'Cerrar libreta' : 'Abrir libreta') +
          (state.snapshot ? ' · Caso de práctica' : ' · El Cairo')}
      </Action>
      {open && (
        <>
          <Label>Antes · {state.original.notice}</Label>
          {current ? (
            <Label>Ahora · {clockLabel(current.minute)} · Cambio por el calor</Label>
          ) : (
            <Label>Por confirmar · Aviso vigente</Label>
          )}
          {current && (
            <>
              <Label>Regla general · Acceso norte con sombra</Label>
              <Label>
                Excepción · Entrada principal si necesitas la rampa{guide ? ' · Guía adentro' : ''}
              </Label>
            </>
          )}
          {(['sam', 'luz'] as const).map(
            (p) =>
              known[p] !== undefined && (
                <Label key={p}>
                  {p === 'sam' ? 'Sam' : 'Luz'} ·{' '}
                  {known[p] ? 'Necesita la rampa' : 'No necesita la rampa'}
                  {state.routes[p] ? ' · Ruta confirmada' : ''}
                </Label>
              ),
          )}
          {practiceBrief && <Label>Dato del caso de práctica · La guía espera adentro.</Label>}
          {current && !practiceBrief && pending.length > 0 && (
            <Label>
              {state.snapshot ? 'Datos sin consultar en esta práctica' : 'Por confirmar'} ·{' '}
              {pending.join(' · ')}
            </Label>
          )}
          {relay.bring && (
            <Label>
              Jules · {[relay.bring, relay.sequence, relay.ban].filter(Boolean).join(' ')}
            </Label>
          )}
          {state.misunderstanding && !state.correction && (
            <Label>Por aclarar · Jules · {state.misunderstanding}</Label>
          )}
          {state.question && !state.clarification && (
            <Label>Por aclarar · Grupo · {state.question}</Label>
          )}
          {audiences.people && <Label>Participantes · {audiences.people.text}</Label>}
          {audiences.coordinator && <Label>Coordinación · {audiences.coordinator.text}</Label>}
          {delivered && <Label>Mensaje enviado · {delivered.text}</Label>}
        </>
      )}
      {!open && turn === 'ask' && pending.length > 0 && (
        <Label>Por confirmar · {pending.join(' · ')}</Label>
      )}
      {choosing && onSwitch && (
        <Action journal secondary onPress={() => onSwitch(second)}>
          {second === 'people' ? 'Escribir primero al grupo' : 'Escribir primero a coordinación'}
        </Action>
      )}
    </JournalLeaf>
  );
}
