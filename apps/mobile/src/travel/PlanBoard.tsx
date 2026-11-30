import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { CalendarDays } from 'lucide-react-native';
import type { PlanScenarioDefinition, PlanSlot } from '@lingoquest/course-pack';
import { formatPlanTime, type PlanScenarioState } from '@lingoquest/offline-engine';
import { JournalLeaf } from '../Journal';
import { useTheme } from '../theme';
import { Label } from '../ui';

const labels = {
  draft: 'Borrador',
  proposed: 'Propuesta',
  confirmed: 'Confirmado',
  cancelled: 'Cancelado',
  superseded: 'Sustituido',
};

export function PlanBoard({
  definition,
  state,
  selectedId,
  onSelect,
}: {
  definition: PlanScenarioDefinition;
  state: PlanScenarioState;
  selectedId: string;
  onSelect?: (id: string) => void;
}) {
  const { colors } = useTheme();
  const [notesOpen, setNotesOpen] = useState(false);
  const venue = (id: string) => definition.venues.find((item) => item.id === id);
  const summary = ({ venueId, start }: PlanSlot) =>
    `${definition.dayLabel.en}, ${formatPlanTime(start)} · ${venue(venueId)?.name.en}`;
  const contact = definition.participants.find(
    ({ id }) => id === (state.confirmed && venue(state.confirmed.venueId)?.contact),
  );
  return (
    <JournalLeaf kind="notebook" testID="travel-plan-board" style={styles.board}>
      <View style={styles.row}>
        <CalendarDays size={21} color={colors.teal} accessible={false} />
        <Label style={styles.bold}>Un nuevo plan en Lisboa</Label>
      </View>
      <View style={styles.section}>
        <Label style={styles.bold}>Plan original · {labels[state.originalStatus]}</Label>
        <Label>
          {definition.activity.en} · {summary(definition.original)}
        </Label>
      </View>
      {state.eventId && (
        <View style={styles.section}>
          <Label style={styles.bold}>Cambió el lugar · La actividad sigue</Label>
          <Label>{definition.event.notice.en}</Label>
        </View>
      )}
      {onSelect && (
        <View style={styles.row}>
          {definition.participants.map(({ id, name }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`Hablar con ${name}`}
              accessibilityState={{ selected: selectedId === id }}
              onPress={() => onSelect(id)}
              style={[
                styles.chip,
                {
                  borderColor: selectedId === id ? colors.teal : colors.line,
                },
              ]}
            >
              <Label>{name}</Label>
            </Pressable>
          ))}
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: notesOpen }}
        onPress={() => setNotesOpen(!notesOpen)}
        style={styles.toggle}
      >
        <Label style={styles.bold}>
          {notesOpen ? 'Ocultar horarios y lugares' : 'Ver horarios y lugares'}
        </Label>
      </Pressable>
      {notesOpen && (
        <View style={styles.section}>
          {definition.participants.map(({ id, name, schedule }) => (
            <Label key={id}>
              {name} · {state.consulted.includes(id) ? schedule.en : 'Horario por consultar'}
            </Label>
          ))}
          {definition.venues.map(({ id, name, note, hours }) => (
            <Label key={id}>
              {name.en} · {formatPlanTime(hours[0])}–{formatPlanTime(hours[1])}. {note.en}
            </Label>
          ))}
          {state.proposals
            .filter(({ status }) => status === 'cancelled')
            .map((slot) => (
              <Label key={`${slot.venueId}:${slot.start}`}>{summary(slot)} · No disponible</Label>
            ))}
          <Label>Horarios, lugares de encuentro y avisos ficticios.</Label>
        </View>
      )}
      {state.proposals.some(({ status }) => status === 'proposed') && (
        <View style={styles.section}>
          <Label style={styles.bold}>Propuestas</Label>
          {state.proposals
            .filter(({ status }) => status === 'proposed')
            .map((slot) => (
              <Label key={`${slot.venueId}:${slot.start}`}>
                {summary(slot)} ·{' '}
                {slot === state.proposals[state.selected ?? -1]
                  ? 'Aceptada'
                  : slot.responses.player === 'declined'
                    ? 'Rechazada por ti'
                    : 'Por acordar'}
              </Label>
            ))}
        </View>
      )}
      {state.confirmed && state.eventId && (
        <View style={styles.section} testID="travel-plan-confirmed">
          <Label style={styles.bold}>Plan confirmado</Label>
          <Label>
            {definition.activity.en} · {summary(state.confirmed)}
          </Label>
          <Label>{definition.participants.map(({ name }) => name).join(', ')} y tú</Label>
          {contact && <Label>{contact.name} confirma el lugar.</Label>}
        </View>
      )}
      {state.help.text && (
        <Label>
          {state.help.text === 'done'
            ? `Avisaste a ${state.notified.join(', ')}.`
            : `Aviso pendiente · Tú · ${definition.notificationRecipients.join(', ')}`}
        </Label>
      )}
    </JournalLeaf>
  );
}

const styles = StyleSheet.create({
  board: { gap: 9 },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  section: { gap: 4 },
  bold: { fontWeight: '700' },
  chip: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    minHeight: 44,
    justifyContent: 'center',
  },
  toggle: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
});
