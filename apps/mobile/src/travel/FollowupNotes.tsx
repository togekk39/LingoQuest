import React, { useState } from 'react';
import { inquiryTurns, type FollowupState, type FollowupTurn } from '@lingoquest/course-pack';
import { JournalLeaf } from '../Journal';
import { Label } from '../ui';
import { Action } from '../features/FeatureUI';

const choices = {
  onset: 'Preguntar desde cuándo',
  frequency: 'Preguntar con qué frecuencia',
  log: 'Leer el registro provisional',
};
export function FollowupNotes({
  state,
  turn,
  onSwitch,
}: {
  state: FollowupState;
  turn: FollowupTurn;
  onSwitch?: (turn: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const has = (id: FollowupTurn) => state.history.some((h) => h.turn === id);
  const choosing = inquiryTurns.some((id) => id === turn);
  const equipment = state.camera || turn === 'incident';
  return (
    <JournalLeaf compact kind="notebook" testID="followup-notes" style={{ gap: 5 }}>
      <Action journal secondary onPress={() => setOpen(!open)}>
        {(open ? 'Cerrar línea de tiempo' : 'Ver línea de tiempo') +
          (state.snapshot ? ' · Caso de práctica' : ' · Singapur')}
      </Action>
      {open && (
        <>
          <Label>Jueves 11 de junio · Caso ficticio</Label>
          {equipment ? (
            <>
              {state.camera && (
                <>
                  <Label>Registro del taller</Label>
                  <Label>Lunes → jueves · Tres días de apagones intermitentes</Label>
                  <Label>Miércoles · Dejó de grabar durante el taller</Label>
                </>
              )}
              {state.service && (
                <Label>
                  Soporte · Sábado en la tarde. Llevar una muestra de grabación al mostrador de
                  soporte. Subirla si el archivo es demasiado grande.
                </Label>
              )}
              {state.collection && (
                <Label>
                  Último aviso · Entrega y recogida en el estudio. Se mantiene el horario.
                </Label>
              )}
              {has('sample') && <Label>Soporte confirmó la condición para subir la muestra.</Label>}
            </>
          ) : (
            <>
              {state.throat && (
                <Label>Noah · Martes → jueves · Dos días con dolor de garganta</Label>
              )}
              {state.head && <Label>Noah · Miércoles → jueves · Un día con dolor de cabeza</Label>}
              {has('log') && (
                <Label>Registro provisional · Tos todo el miércoles · Sueño sin datos</Label>
              )}
              {has('onset') && (
                <Label>Noah · Tos desde el martes. Hora de inicio desconocida.</Label>
              )}
              {has('frequency') && <Label>Noah · Tos intermitente por la noche</Label>}
              {state.continuous === 'no' && <Label>Corrección de Noah · No fue todo el día.</Label>}
              {state.cough && (
                <Label>
                  Último relato · Dos días con tos. Tosió anoche. Últimamente duerme mejor.
                </Label>
              )}
              {state.original && (
                <Label>
                  Aisha · Reserva original para el viernes en la mañana. Llevar las notas de los
                  síntomas a recepción. Si faltan, consultar en recepción.
                </Label>
              )}
              {state.current && (
                <Label>
                  Actualización de Aisha · Registro en el mostrador este. Se mantienen la fecha y
                  las notas. Preguntar por Aisha al llegar.
                </Label>
              )}
              {state.misunderstanding && (
                <Label>
                  Noah pensaba registrarse en recepción.{' '}
                  {state.corrected ? 'Ya le aclaraste el cambio.' : 'Falta aclararlo.'}
                </Label>
              )}
              {state.callIfMissing === 'yes' && (
                <Label>Aisha confirmó que si faltan las notas, hay que llamar a recepción.</Label>
              )}
              {state.confirmation && <Label>Recordatorio enviado · {state.confirmation}</Label>}
            </>
          )}
        </>
      )}
      {choosing &&
        onSwitch &&
        inquiryTurns
          .filter((id) => id !== turn && !has(id))
          .map((id) => (
            <Action journal secondary key={id} onPress={() => onSwitch(id)}>
              {choices[id]}
            </Action>
          ))}
    </JournalLeaf>
  );
}
