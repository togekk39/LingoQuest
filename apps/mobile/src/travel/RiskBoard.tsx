import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  riskInquiries,
  type RiskSource,
  type RiskTurn,
  type RiskState,
} from '@lingoquest/course-pack';
import { currentRiskSources, riskNotebook } from '@lingoquest/offline-engine';
import { JournalLeaf } from '../Journal';
import { Label } from '../ui';
import { Action } from '../features/FeatureUI';
const category = {
  unknown: 'Sin confirmar',
  possible: 'Posible',
  likely: 'Probable',
  expected: 'Previsto',
  confirmed: 'Confirmado',
  unavailable: 'No disponible',
  personal: 'Punto de vista',
};
const plan = { shelter: 'sendero resguardado', ferry: 'ferry', postpone: 'aplazar' };
const service = { running: 'en servicio', suspended: 'suspendido', unknown: 'sin confirmar' };
const questions = { map: 'Consultar el plano', needs: 'Escuchar al equipo' };
export function RiskBoard({
  state,
  turn,
  sources,
  onSwitch,
}: {
  state: RiskState;
  turn?: RiskTurn;
  sources: RiskSource[];
  onSwitch?: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [past, setPast] = useState(false);
  const received = riskNotebook(state, sources);
  const event = turn === 'outlook' || received.some((s) => s.place === 'Centro vecinal');
  const notes = received.filter((s) => event === (s.place === 'Centro vecinal'));
  const current = currentRiskSources(notes, event ? '2042-05-17T14:00' : '2042-05-16T12:00');
  const prior = notes.filter((s) => !current.includes(s));
  const exchange =
    turn === 'defend'
      ? state.objection
      : turn === 'objection'
        ? state.history.find((h) => h.turn === 'move')?.reply
        : undefined;
  return (
    <JournalLeaf compact kind="notebook" testID="risk-board" style={styles.sheet}>
      <Label style={styles.date}>
        {event ? '17' : '16'} de mayo de 2042 ·{' '}
        {state.snapshot ? 'Práctica simulada' : 'Simulación'}
      </Label>
      <Action journal secondary onPress={() => setOpen(!open)}>
        {open ? 'Cerrar libreta' : 'Comparar fuentes'} · {notes.length}
      </Action>
      {open && (
        <>
          {!event && <Label>Plan inicial · {state.original}</Label>}
          {!notes.length && (
            <View style={styles.note}>
              <Label style={styles.date}>Clasifica cada dato al escuchar</Label>
              <Label>Previsión · posible, probable o prevista</Label>
              <Label>Hecho · confirmado o descartado</Label>
              <Label>Pendiente · falta comprobarlo</Label>
            </View>
          )}
          {prior.length > 0 && (
            <Action journal secondary onPress={() => setPast(!past)}>
              {past ? 'Ocultar versiones anteriores' : 'Ver versiones anteriores'}
            </Action>
          )}
          {(past ? notes : current).map((s) => (
            <View key={s.id} style={styles.note}>
              <Label style={styles.date}>
                {s.issued.slice(-5)} · {s.author} · {s.place}
              </Label>
              <Label>
                {prior.includes(s) ? 'Versión anterior' : category[s.certainty]} · {s.scope}
                {s.effective !== s.issued ? ' · desde ' + s.effective.slice(-5) : ''}
              </Label>
              <Label>
                {s.proposition}
                {s.condition ? ' ' + s.condition : ''}
              </Label>
            </View>
          ))}
          {!event && state.proposed && (
            <Label>
              Propuesta inicial · {plan[state.proposed]}
              {state.invalidated ? ' · ya no aplica' : ''}
            </Label>
          )}
          {!event && state.agreed && <Label>Acuerdo · {plan[state.agreed]}</Label>}
        </>
      )}
      {!event && state.sailing && (
        <Label>
          Ferry · {{ ten: '10:00', eleven: '11:00', noon: '12:00' }[state.sailing]} ·{' '}
          {service[state.service]}
        </Label>
      )}
      {exchange && <Label>{exchange}</Label>}
      {onSwitch &&
        riskInquiries.some((t) => t === turn) &&
        riskInquiries
          .filter((t) => t !== turn && !state.history.some((h) => h.turn === t))
          .map((t) => (
            <Action key={t} journal secondary onPress={() => onSwitch(t)}>
              {questions[t]}
            </Action>
          ))}
    </JournalLeaf>
  );
}
const styles = StyleSheet.create({
  sheet: { gap: 6 },
  date: { fontWeight: '700' },
  note: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: '#869f98',
    paddingVertical: 6,
    gap: 3,
  },
});
