import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowDown, MapPin, NotebookPen } from 'lucide-react-native';
import type { RouteScenarioDefinition, RouteScenarioTurn } from '@lingoquest/course-pack';
import { routePlanDetails, type RouteScenarioState } from '@lingoquest/offline-engine';
import { JournalLeaf } from '../Journal';
import { useTheme } from '../theme';
import { Label } from '../ui';

type Props = {
  definition: RouteScenarioDefinition;
  state: RouteScenarioState;
  intent?: RouteScenarioTurn['intent'];
  selectedId?: string;
  onSelect?: (id: string) => void;
  disabled: boolean;
};

const clock = (minutes: number) => {
  const hour = Math.floor(minutes / 60);
  return `${hour}:${String(minutes % 60).padStart(2, '0')}`;
};
const entrances = { north: 'Entrada norte', south: 'Entrada sur' } as const;

export function RouteBoard({ definition, state, intent, selectedId, onSelect, disabled }: Props) {
  const { colors } = useTheme();
  const traveler = definition.travelers.find(({ id }) => id === state.travelerId);
  const mapRoute = definition.routes.find(({ id }) => id === state.proposal?.routeId);
  const showRoutes = intent === 'choose-traveler' || intent === 'recommend' || intent === 'propose';
  const showMap = intent === 'propose' || intent === 'directions';
  const people = traveler ? [traveler] : definition.travelers;
  return (
    <JournalLeaf kind="notebook" testID="travel-route-board" style={styles.board}>
      <View style={styles.heading}>
        <NotebookPen size={20} color={colors.teal} accessible={false} />
        <Text style={[styles.title, { color: colors.ink }]}>{definition.title.es}</Text>
      </View>
      {!!traveler && (
        <View testID="travel-route-active-traveler">
          <Label>Ayudas a {traveler.name}</Label>
        </View>
      )}
      {people.map((person) => {
        const known = state.known.includes(person.id);
        const selected = person.id === selectedId;
        return (
          <View key={person.id} style={styles.row} testID={`travel-route-needs-${person.id}`}>
            {onSelect && !known ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Hablar con ${person.name}`}
                accessibilityState={{ selected, disabled }}
                testID={`travel-route-talk-${person.id}`}
                disabled={disabled}
                onPress={() => onSelect(person.id)}
                style={[
                  styles.contact,
                  { borderColor: colors.teal },
                  selected && { backgroundColor: colors.teal },
                ]}
              >
                <Text style={{ color: selected ? colors.paper : colors.ink }}>{person.name}</Text>
              </Pressable>
            ) : (
              <Text style={[styles.title, { color: colors.ink }]}>{person.name}</Text>
            )}
            <Label>{known ? person.needs.es : 'Por preguntar'}</Label>
          </View>
        );
      })}
      {showRoutes && (
        <View style={styles.routeList} testID="travel-route-cards">
          <Label>Datos ficticios · Salida a las {clock(definition.departure)} a. m.</Label>
          {definition.routes.map((route) => {
            const path = routePlanDetails(definition, route);
            const access = path.stepFree ? 'sin escalones' : 'requiere usar escalones';
            return (
              <View key={route.id} style={[styles.card, { borderColor: colors.line }]}>
                <Text style={[styles.title, { color: colors.ink }]}>{route.name.es}</Text>
                <Label>
                  HKD {route.fare} · {path.duration} min · {route.distance} km · {route.bags}{' '}
                  {route.bags === 1 ? 'maleta' : 'maletas'}
                </Label>
                <Label>
                  {entrances[path.entrance]} · {access} · {clock(path.arrival)} a. m.
                </Label>
              </View>
            );
          })}
        </View>
      )}
      {!!state.original && (
        <View style={styles.row} testID="travel-route-original">
          <Text style={[styles.title, { color: colors.ink }]}>Ruta original</Text>
          <Label>
            {definition.routes.find(({ id }) => id === state.original?.routeId)?.name.es} ·{' '}
            {entrances[state.original.entrance]} · {clock(state.original.arrival)} a. m.
          </Label>
          <Label>{state.original.reason.es}</Label>
        </View>
      )}
      {!!state.announcementId && !!definition.announcement && (
        <View style={styles.routeList}>
          <View style={[styles.card, { borderColor: colors.teal }]} testID="travel-route-notice">
            <Text style={[styles.title, { color: colors.ink }]}>Aviso de práctica</Text>
            <Label>{definition.announcement.message.en}</Label>
          </View>
          {showMap && (
            <View style={[styles.card, { borderColor: colors.line }]} testID="travel-route-map">
              <Text style={[styles.title, { color: colors.ink }]}>Mapa del cruce</Text>
              <View style={styles.heading}>
                <MapPin size={17} color={colors.teal} accessible={false} />
                <Label>Salida · {definition.start}</Label>
              </View>
              <ArrowDown size={17} color={colors.teal} accessible={false} />
              <Label>Puerto Victoria · Star Ferry o túnel por carretera</Label>
              <ArrowDown size={17} color={colors.teal} accessible={false} />
              <View style={styles.heading}>
                <MapPin size={17} color={colors.teal} accessible={false} />
                <Label>Llegada · {definition.destination}</Label>
              </View>
              <Label>Entrada norte · elevador fuera de servicio</Label>
              <Label>Entrada sur · rampa</Label>
              {(mapRoute
                ? [mapRoute]
                : definition.routes.filter(({ directions }) => directions)
              ).map(
                (route) =>
                  !!route.directions && (
                    <Label key={route.id}>
                      {route.name.es} · {route.directions.es}
                    </Label>
                  ),
              )}
            </View>
          )}
        </View>
      )}
      {!!state.proposal && (
        <View style={styles.row} testID="travel-route-proposal">
          <Text style={[styles.title, { color: colors.ink }]}>
            {state.confirmed ? 'Ruta confirmada' : 'Ruta propuesta'}
          </Text>
          <Label>
            {mapRoute?.name.es} · {entrances[state.proposal.entrance]} ·{' '}
            {clock(state.proposal.arrival)} a. m.
          </Label>
          <Label>{state.proposal.reason.es}</Label>
        </View>
      )}
      {!!state.sent && (
        <View style={styles.row} testID="travel-route-sent">
          <Text style={[styles.title, { color: colors.ink }]}>Mensaje recibido por Mei</Text>
          <Label>{state.sent.message}</Label>
        </View>
      )}
    </JournalLeaf>
  );
}

const styles = StyleSheet.create({
  board: { gap: 10 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  title: { fontWeight: '700', fontSize: 16 },
  routeList: { gap: 7 },
  card: { borderWidth: 1, borderRadius: 8, padding: 8, gap: 4 },
  row: { gap: 3 },
  contact: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 8,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 15,
  },
});
