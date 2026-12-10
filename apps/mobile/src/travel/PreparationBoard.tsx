import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NotebookPen } from 'lucide-react-native';
import type {
  PreparationScenarioDefinition,
  PreparationScenarioState,
} from '@lingoquest/offline-engine';
import { JournalLeaf } from '../Journal';
import { useTheme } from '../theme';
import { Label } from '../ui';

export function PreparationBoard({
  definition,
  state,
  selectedId,
  onSelect,
  disabled,
}: {
  definition: PreparationScenarioDefinition;
  state: PreparationScenarioState;
  selectedId: string;
  onSelect?: (id: string) => void;
  disabled: boolean;
}) {
  const { colors } = useTheme();
  return (
    <JournalLeaf kind="notebook" testID="travel-preparation-board" style={styles.board}>
      <View style={styles.heading}>
        <NotebookPen size={21} color={colors.teal} accessible={false} />
        <Text style={[styles.title, { color: colors.ink }]}>{definition.title.es}</Text>
      </View>
      {onSelect && (
        <View style={styles.contacts}>
          {definition.participants.map((person) => {
            const selected = selectedId === person.id;
            return (
              <Pressable
                key={person.id}
                accessibilityRole="button"
                accessibilityLabel={`Hablar con ${person.name}`}
                accessibilityState={{ selected, disabled }}
                testID={`travel-preparation-talk-${person.id}`}
                disabled={disabled}
                onPress={() => onSelect(person.id)}
                style={[
                  styles.contact,
                  { borderColor: colors.teal },
                  selected && { backgroundColor: colors.teal },
                ]}
              >
                <Text style={[styles.name, { color: selected ? colors.paper : colors.ink }]}>
                  {person.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
      {onSelect && (
        <Label>{definition.participants.find(({ id }) => id === selectedId)?.role.es}</Label>
      )}
      {definition.facts
        .filter((fact) => !definition.items.length || state.known.includes(fact.id))
        .map((fact) => {
          const person = definition.participants.find(({ id }) => id === fact.personId);
          const known = state.known.includes(fact.id);
          const details = state.details.includes(fact.id);
          const recorded = state.records.includes(fact.id);
          return (
            <View
              key={fact.id}
              testID={`travel-preparation-fact-${fact.id}`}
              style={[styles.row, { borderColor: colors.line }]}
            >
              <Text style={[styles.name, { color: colors.ink }]}>
                {person?.name} · {fact.activity.es}
              </Text>
              <Label>
                {details ? fact.detail?.reply.es : known ? fact.experience.es : 'Por preguntar'}
              </Label>
              {recorded && <Label>Registrado en la libreta</Label>}
            </View>
          );
        })}
      {definition.experienceAssignments
        ?.filter(({ factId }) => state.records.includes(factId))
        .map(({ factId, role }) => (
          <Label key={factId}>{role.es}</Label>
        ))}
      {definition.items.map((item) => {
        const work = state.work.find(({ itemId }) => itemId === item.id);
        const checked = state.checked.includes(item.id);
        const owner =
          work?.ownerId === 'player'
            ? 'Tú'
            : definition.participants.find(({ id }) => id === work?.ownerId)?.name;
        const status =
          work?.status === 'committed'
            ? 'Compromiso acordado'
            : work?.status === 'done' && (checked || item.assignable || state.phase === 'complete')
              ? 'Terminado'
              : checked ||
                  (item.assignable && state.work.some(({ status }) => status === 'committed')) ||
                  state.phase === 'complete'
                ? 'Pendiente'
                : 'Por verificar';
        return (
          <View
            key={item.id}
            testID={`travel-preparation-item-${item.id}`}
            style={[styles.row, { borderColor: colors.line }]}
          >
            <Text style={[styles.name, { color: colors.ink }]}>{item.label.es}</Text>
            <Label>{[status, owner].filter(Boolean).join(' · ')}</Label>
          </View>
        );
      })}
    </JournalLeaf>
  );
}

const styles = StyleSheet.create({
  board: { gap: 8 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 17, fontWeight: '700', flex: 1 },
  contacts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  contact: {
    minHeight: 44,
    minWidth: 54,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 8,
    borderWidth: 1,
    borderRadius: 10,
  },
  name: { fontWeight: '700' },
  row: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 6, gap: 2 },
});
