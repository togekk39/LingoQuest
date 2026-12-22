import React, { useState } from 'react';
import type { TravelCheckpoint, TravelMission } from '@lingoquest/offline-engine';
import { JournalLeaf } from '../Journal';
import { Action } from '../features/FeatureUI';
import { Label } from '../ui';

export function CapeTownNotebook({
  current,
  mission,
  study,
}: {
  current: TravelCheckpoint;
  mission: TravelMission;
  study: boolean;
}) {
  const [open, setOpen] = useState(false);
  const book = current.notebook;
  if (!book || current.finished) return null;
  const { first, second, publication, verified } = book;
  const known = (id: string) => {
    const index = mission.steps.findIndex((s) => s.id === id);
    return index < 0 || index < current.step || (index === current.step && current.result?.correct);
  };
  const later = mission.id !== 'cape-quay' && mission.id !== 'cape-inquiry';
  const consulted = [first, second];
  return (
    <JournalLeaf compact testID="cape-notebook" kind="notebook" style={{ gap: 6 }}>
      <Action journal secondary onPress={() => setOpen(!open)}>
        {(open ? 'Cerrar libreta' : 'Ver libreta de fuentes') +
          (study ? ' · Práctica' : ' · Viaje ficticio')}
      </Action>
      {open && (
        <>
          <Label>Tablero · 3:30 p. m. · Horario programado</Label>
          {known('cape-lebo-listen') && (
            <Label>
              Lebo · Antes de las 3:30 · Le pareció que el ferry zarpó antes. Estaba lejos.
              {later || consulted.includes('Lebo')
                ? ' Desde la otra acera no distinguía las cuerdas.'
                : ''}
            </Label>
          )}
          {known('cape-sofia-listen') && (
            <Label>
              Sofia · 3:30 · Vio subir a pasajeros.
              {later || consulted.includes('Sofia') ? ' Se fue antes de que el ferry zarpara.' : ''}
            </Label>
          )}
          {known('cape-log-listen') && (
            <Label>
              Terminal · Al inicio, el personal revisaba la bitácora. La salida real estaba por
              confirmar.
            </Label>
          )}
          {later && known('cape-cross') && (
            <Label>Aviso · Pide el resultado en el módulo de información.</Label>
          )}
          {first && (
            <Label>
              Consultaste a {first}
              {second ? ' y después a ' + second : '. Falta la otra entrevista.'}
            </Label>
          )}
        </>
      )}
      {publication && (
        <>
          <Label>
            {publication.plan === 'A'
              ? 'A · Aviso provisional al grupo'
              : 'B · Petición interna, sin aviso público'}
          </Label>
          <Label>{publication.message}</Label>
          <Label>
            {publication.plan === 'A' ? 'Sam' : 'Luz'} · {publication.objection}
          </Label>
          {publication.response && <Label>{publication.response}</Label>}
        </>
      )}
      {verified && (
        <Label>
          Seguimiento ficticio · Bitácora verificada del viaje de las 3:30 · Salida real a las 3:38
          p. m. · Causa desconocida
        </Label>
      )}
    </JournalLeaf>
  );
}
