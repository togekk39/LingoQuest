import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Backpack, BusFront, Signpost, Sofa, Ticket, Trees } from 'lucide-react-native';
import { JournalLeaf } from '../Journal';
import { useTheme } from '../theme';

const clues = {
  bus: [BusFront, 'Autobús'],
  tree: [Trees, 'Árbol'],
  stop: [Signpost, 'Parada'],
  time: [Ticket, 'Salida · 8:00'],
  park: [Trees, 'Parque'],
  bench: [Sofa, 'Banco'],
  bag: [Backpack, 'Mochila'],
  blue: [Backpack, 'Azul', '#1665CF'],
  red: [Backpack, 'Roja', '#BC3437'],
} as const;
const scenes: Record<string, (keyof typeof clues)[]> = {
  bus_vehicle: ['bus', 'tree'],
  travel_bus_vehicle: ['bus', 'tree'],
  bus_stop: ['bus', 'stop'],
  travel_bus_stop: ['bus', 'stop'],
  bus_eight: ['bus', 'time', 'tree'],
  bus_park: ['park', 'stop'],
  travel_bus_park: ['park', 'stop'],
  travel_bus_landmark: ['park', 'stop'],
  bus_the: ['stop'],
  bus_the_park: ['park'],
  bus_the_stop: ['stop'],
  bus_model: ['park', 'stop'],
  bus_next: ['park', 'stop'],
  travel_bus_next: ['park', 'bench', 'stop'],
  bus_it: ['park', 'stop'],
  bus_answer: ['park', 'stop'],
  bus_reference: ['stop', 'park'],
  bag_object: ['bag', 'bag'],
  bag_blue: ['blue'],
  bag_red: ['red'],
  bag_blue_label: ['blue'],
  bag_red_label: ['red'],
  travel_bag_read: ['blue', 'red'],
};

export function PlazaClue({ stepId }: { stepId: string }) {
  const { colors: C } = useTheme();
  const scene = scenes[stepId];
  if (!scene) return null;
  return (
    <JournalLeaf compact tint="mint" kind="notebook">
      <View
        style={styles.strip}
        accessible
        accessibilityRole="image"
        accessibilityLabel={scene.map((key) => clues[key][1]).join(' · ')}
      >
        {scene.map((key, i) => {
          const [Icon, label, tint] = clues[key];
          return (
            <React.Fragment key={i}>
              {i > 0 && <View style={[styles.line, { backgroundColor: C.teal }]} />}
              <View style={styles.place}>
                <Icon size={28} color={tint ?? C.teal} />
                <Text style={[styles.name, { color: C.ink }]}>{label}</Text>
              </View>
            </React.Fragment>
          );
        })}
      </View>
    </JournalLeaf>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 9 },
  line: { width: 18, height: 2, opacity: 0.5 },
  place: { alignItems: 'center', flex: 1, gap: 3, maxWidth: 112 },
  name: { fontFamily: 'ManropeBold', fontSize: 13, textAlign: 'center' },
});
