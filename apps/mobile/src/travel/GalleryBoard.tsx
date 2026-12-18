import React, { useState } from 'react';
import { galleryInquiries, type GalleryState, type GalleryTurn } from '@lingoquest/course-pack';
import { JournalLeaf } from '../Journal';
import { Label } from '../ui';
import { Action } from '../features/FeatureUI';

const sources = {
  board: 'Consultar el plan anterior',
  absence: 'Escuchar a Eva',
  approval: 'Preguntar a Haru',
};
const status = {
  started: 'en curso',
  assigned: 'asignada',
  completed: 'lista',
  blocked: 'en espera de aprobación',
  approved: 'aprobada',
  published: 'publicada',
  proposed: 'propuesta',
};
export function GalleryBoard({
  state,
  turn,
  onSwitch,
}: {
  state: GalleryState;
  turn: GalleryTurn;
  onSwitch?: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const has = (id: GalleryTurn) => state.history.some((h) => h.turn === id);
  return (
    <JournalLeaf kind="notebook" compact testID="gallery-board" style={{ gap: 6 }}>
      <Action journal secondary onPress={() => setOpen(!open)}>
        {(open ? 'Cerrar tablero' : 'Ver tablero') + (state.snapshot ? ' · Práctica' : ' · Tokio')}
      </Action>
      {open && (
        <>
          {!state.history.length && !state.tasks.length && (
            <Label>Consulta a las personas y revisa los avisos para completar tu libreta.</Label>
          )}
          {has('ask') && !has('scope') && <Label>Solicitud enviada · espera una respuesta.</Label>}
          {has('scope') && <Label>Haru · Origami para tu diario. Sin flash ni visitantes.</Label>}
          {has('guest') && <Label>Eva · Sin retratos ni publicaciones en internet.</Label>}
          {state.agreed && (
            <Label>
              {state.agreed === 'return'
                ? 'Acordaron volver después del taller.'
                : 'Acordaron usar el dibujo de Eva.'}
            </Label>
          )}
          {has('progress') && <Label>Avance · Luz terminó las fotos.</Label>}
          {has('milestones') && (
            <Label>Viernes · revisión de pies de foto. Sábado · apertura.</Label>
          )}
          {has('obstacle') && <Label>Obstáculo · falta aprobación.</Label>}
          {state.available === false && (
            <Label>Eva no está disponible. Retiró el permiso de exhibir el dibujo.</Label>
          )}
          {state.tasks.length > 0 && (
            <Label>
              {state.version === 1
                ? 'Plan anterior · por verificar'
                : 'Plan actualizado · versión ' + state.version}
            </Label>
          )}
          {state.tasks.map((t) => (
            <Label key={t.id}>
              {t.owner} · {t.description} · {status[t.status]}
            </Label>
          ))}
          {state.approval === 'pending' && (
            <Label>Carpeta · solo borrador. Falta la aprobación.</Label>
          )}
          {state.alternative === 'signs' && (
            <Label>Alternativa · usar los letreros disponibles.</Label>
          )}
          {has('venue') && <Label>Haru · galería cerrada por reparaciones.</Label>}
          {has('rumor') && <Label>Sam recuerda el correo anterior.</Label>}
          {has('change') && (
            <Label>
              Estudio disponible el sábado. Puerta lateral ·{' '}
              {state.access ? 'abierta' : 'por confirmar'}.
            </Label>
          )}
          {has('revise') && <Label>Acuerdo · usar el estudio.</Label>}
        </>
      )}
      {onSwitch &&
        galleryInquiries.some((t) => t === turn) &&
        galleryInquiries
          .filter((t) => t !== turn && !has(t))
          .map((t) => (
            <Action journal secondary key={t} onPress={() => onSwitch(t)}>
              {sources[t]}
            </Action>
          ))}
    </JournalLeaf>
  );
}
