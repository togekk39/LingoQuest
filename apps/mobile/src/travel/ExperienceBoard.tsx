import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ClipboardList } from 'lucide-react-native';
import type { ExperienceScenarioDefinition } from '@lingoquest/course-pack';
import type { ExperienceScenarioState } from '@lingoquest/offline-engine';
import { JournalLeaf } from '../Journal';
import { useTheme } from '../theme';
import { Label } from '../ui';

const labels = {
  pending: 'Pendiente',
  promised: 'Compromiso',
  done: 'Hecho',
};

export function ExperienceBoard({
  definition,
  state,
  selectedId,
  onSelect,
}: {
  definition: ExperienceScenarioDefinition;
  state: ExperienceScenarioState;
  selectedId: string;
  onSelect?: (id: string) => void;
}) {
  const { colors } = useTheme();
  const [notesOpen, setNotesOpen] = useState(!definition.tasks?.length);
  const timeline = state.notes.filter(({ kind }) => kind === 'record');
  const notes = state.notes.filter(({ kind }) => kind !== 'record');
  const name = (id: string) =>
    id === 'player' ? 'Tú' : definition.participants.find((person) => person.id === id)?.name;
  return (
    <JournalLeaf kind="notebook" testID="travel-experience-board" style={styles.board}>
      <View style={styles.row}>
        <ClipboardList size={20} color={colors.teal} accessible={false} />
        <Label style={styles.bold}>{definition.title.es}</Label>
      </View>
      <Label>{definition.subtitle.es}</Label>
      {onSelect && (
        <View style={styles.row}>
          {definition.participants.map(({ id, name, role }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`Hablar con ${name}`}
              accessibilityState={{ selected: selectedId === id }}
              onPress={() => onSelect(id)}
              style={[styles.chip, { borderColor: selectedId === id ? colors.teal : colors.line }]}
            >
              <Label style={styles.bold}>{name}</Label>
              <Label>{role.es}</Label>
            </Pressable>
          ))}
        </View>
      )}
      {!!timeline.length && (
        <View style={styles.section}>
          <Label style={styles.bold}>Cronología</Label>
          {timeline.map(({ id, label }) => (
            <View key={id} testID={`travel-experience-note-${id}`}>
              <Label>{label.es}</Label>
            </View>
          ))}
        </View>
      )}
      {!!notes.length && (
        <View style={styles.section}>
          {!!definition.tasks?.length ? (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: notesOpen }}
              onPress={() => setNotesOpen(!notesOpen)}
              style={styles.toggle}
            >
              <Label style={styles.bold}>
                {notesOpen ? 'Ocultar notas del viaje' : 'Ver notas del viaje'}
              </Label>
            </Pressable>
          ) : (
            <Label style={styles.bold}>Notas del viaje</Label>
          )}
          {notesOpen &&
            notes.map(({ id, label }) => (
              <View key={id} testID={`travel-experience-note-${id}`}>
                <Label>{label.es}</Label>
              </View>
            ))}
        </View>
      )}
      {!!definition.tasks?.length && (
        <View style={styles.section}>
          <Label style={styles.bold}>Preparativos</Label>
          {definition.tasks.map((task) => {
            const entry = state.work.find(({ taskId }) => taskId === task.id);
            const visible =
              !!entry &&
              (state.checked.includes(task.id) ||
                entry.status !== task.status ||
                state.phase === 'complete');
            return (
              <View key={task.id} testID={`travel-experience-work-${task.id}`}>
                <Label>
                  {task.label.es} · {name(entry?.owner ?? task.owner)} ·{' '}
                  {visible ? labels[entry.status] : 'Por verificar'}
                </Label>
              </View>
            );
          })}
        </View>
      )}
    </JournalLeaf>
  );
}

const styles = StyleSheet.create({
  board: { gap: 9 },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  section: { gap: 4 },
  bold: { fontWeight: '700' },
  toggle: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
  chip: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 5,
    minHeight: 44,
    justifyContent: 'center',
  },
});
