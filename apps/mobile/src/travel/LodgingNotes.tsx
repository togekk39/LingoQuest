import React, { useState } from 'react';
import { View } from 'react-native';
import { clockLabel } from '@lingoquest/contracts';
import type { LodgingState } from '@lingoquest/course-pack';
import { JournalLeaf } from '../Journal';
import { Label } from '../ui';
import { Action } from '../features/FeatureUI';

const labels = {
  repair: 'Reparación hoy',
  double: 'Otra doble aquí',
  nights: 'Dos noches cerca',
  fee: 'Cargo adicional',
};
type Section = 'times' | 'booking' | 'offers' | 'agreement';
export function LodgingNotes({ state, incident }: { state: LodgingState; incident: boolean }) {
  const [open, setOpen] = useState<Section>();
  const { booking, timeline, proposal, agreement, offered, confirmed, unknown, counteroffer } =
    state;
  const toggle = (key: Section, label: string) => (
    <Action journal secondary onPress={() => setOpen(open === key ? undefined : key)}>
      {open === key ? 'Cerrar · ' + label : label}
    </Action>
  );
  const terms = (r: NonNullable<typeof offered>['here']) =>
    (r.room === 'double' ? 'Doble' : 'Individual') +
    ' · ' +
    (r.location === 'here' ? 'Aquí' : 'Hotel cercano') +
    ' · ' +
    r.nights +
    (r.nights === 1 ? ' noche' : ' noches') +
    ' · ' +
    clockLabel(r.available) +
    ' · ' +
    (r.price === 'original' ? 'Precio original' : 'Con recargo');
  return (
    <JournalLeaf compact kind="notebook" testID="lodging-notes" style={{ gap: 6 }}>
      <Label>
        {state.snapshot ? 'Caso de práctica · Datos de ejemplo' : 'Estambul · Alojamiento ficticio'}
      </Label>
      {toggle('times', 'Cronología')}
      {open === 'times' && (
        <>
          <Label>{clockLabel(timeline.arrival)} · Llegada de Maya y tuya</Label>
          <Label>
            {clockLabel(timeline.discovery)} · Mientras deshacías el equipaje, notaste la gotera.
          </Label>
          <Label>
            {clockLabel(timeline.report)} · Avisaste a recepción. La habitación no se puede usar.
          </Label>
        </>
      )}
      {!incident && (
        <>
          {toggle('booking', 'Reserva original · ' + booking.reference)}
          {open === 'booking' && (
            <>
              <Label>
                Confirmada · Una doble para {booking.guests} personas · {booking.nights} noches ·
                Precio original
              </Label>
              <Label>Necesitan el reemplazo antes de las {clockLabel(booking.before)}.</Label>
              {state.asked.map((key) => (
                <Label key={key}>
                  {labels[key]} · {confirmed[key]}
                </Label>
              ))}
              {unknown.length > 0 && (
                <Label>Sin consultar · {unknown.map((q) => labels[q]).join(' · ')}</Label>
              )}
            </>
          )}
          {offered && (
            <>
              {toggle('offers', 'Comparar habitaciones')}
              {open === 'offers' && (
                <View style={{ gap: 5 }}>
                  <Label>Reserva · Doble para dos, dos noches sin recargo</Label>
                  {Object.values(offered).map((o) => (
                    <Label key={o.available}>{terms(o)}</Label>
                  ))}
                </View>
              )}
            </>
          )}
          {proposal && offered && (
            <>
              {toggle('agreement', agreement ? 'Acuerdo confirmado' : 'Propuesta sin aceptar')}
              {open === 'agreement' && (
                <>
                  <Label>{terms(agreement?.terms ?? offered[proposal])}</Label>
                  {state.heardCounter && counteroffer && (
                    <Label>
                      Condición ·{' '}
                      {proposal === 'here'
                        ? 'Esperar en el vestíbulo'
                        : 'Caminar diez minutos al otro hotel'}
                    </Label>
                  )}
                  {(state.details || agreement) && counteroffer?.commitment && (
                    <Label>
                      Compromiso de {counteroffer.commitment.owner} ·{' '}
                      {proposal === 'here'
                        ? 'Guardar las maletas'
                        : 'Enviar la dirección y las indicaciones'}{' '}
                      a más tardar a las {clockLabel(counteroffer.commitment.by)}.
                    </Label>
                  )}
                  {agreement && (
                    <Label>
                      La habitación aún no se entrega.{' '}
                      {state.heardMessage ? 'El recibo sigue pendiente.' : ''}
                    </Label>
                  )}
                  {state.written && <Label>Mensaje enviado · {state.written}</Label>}
                </>
              )}
            </>
          )}
        </>
      )}
    </JournalLeaf>
  );
}
