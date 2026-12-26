import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowRight, ChevronRight, Compass, MapPin, Route } from 'lucide-react-native';
import { chapter, playerIntroductionName } from '@lingoquest/offline-engine';
import { Button } from '../ui';
import {
  JournalArt,
  JournalBrand,
  JournalLeaf,
  PaperInput,
  PaperEdge,
  PaperGrain,
} from '../Journal';
import { useTheme } from '../theme';
import { illustrations } from './illustrations';

export function TravelWelcome({
  busy,
  initialName,
  onAdventure,
  onAssessment,
  onClose,
}: {
  busy: boolean;
  initialName?: string;
  onAdventure: (name?: string) => void;
  onAssessment: (name?: string) => void;
  onClose: (name?: string) => void;
}) {
  const { colors: C } = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const wide = width >= 950 && fontScale <= 1.25;
  const [name, setName] = React.useState(initialName ?? '');
  const normalized = playerIntroductionName(name);
  const invalid = !!name.trim() && !normalized;
  const firstMission = chapter.missions[0];
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: C.paper }]}>
      <PaperGrain />
      <View style={[styles.header, { backgroundColor: C.paper }]}>
        <PaperEdge edge="bottom" tint={C.paper} />
        <JournalBrand small />
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
        <View style={[styles.body, wide && styles.columns]}>
          <View style={styles.intro}>
            <Text accessibilityRole="header" style={[styles.title, { color: C.ink }]}>
              Empieza tu viaje en inglés
            </Text>
            <Text style={[styles.copy, { color: C.muted }]}>
              Acompaña a Sam y practica inglés a tu ritmo. Puedes escuchar las frases y ver su
              traducción.
            </Text>
            <JournalArt source={illustrations.welcome} aspectRatio={2.25} taped />
            <View style={styles.location}>
              <MapPin size={16} color={C.accent} />
              <Text style={[styles.locationText, { color: C.accent }]}>{firstMission.place}</Text>
            </View>
          </View>

          <JournalLeaf
            compact
            kind="notebook"
            style={[styles.choices, { backgroundColor: C.white, borderColor: C.line }]}
          >
            <Text style={[styles.option, { color: C.ink }]}>¿Cómo te llamas?</Text>
            <PaperInput
              accessibilityLabel="Tu nombre"
              placeholder="Tu nombre o uno de práctica (opcional)"
              autoCapitalize="words"
              autoCorrect={false}
              maxLength={60}
              editable={!busy}
              value={name}
              onChangeText={setName}
              style={{ minHeight: 48, paddingHorizontal: 10, color: C.ink }}
            />
            {invalid && (
              <Text accessibilityRole="alert" style={{ color: C.ink }}>
                Escribe un nombre para tu presentación o deja el campo vacío.
              </Text>
            )}
            <Text accessibilityRole="header" style={[styles.choiceTitle, { color: C.ink }]}>
              ¿Por dónde quieres empezar?
            </Text>
            <JournalLeaf
              compact
              kind="postcard"
              style={[styles.departure, { borderColor: C.line }]}
            >
              <JournalLeaf compact kind="stamp" style={[styles.icon, { backgroundColor: C.mint }]}>
                <Compass size={22} color={C.teal} />
              </JournalLeaf>
              <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                <Text style={[styles.option, { color: C.ink }]}>{firstMission.title}</Text>
                <Text style={[styles.detail, { color: C.muted }]}>
                  Empieza desde cero y aprende cómo presentarte · {firstMission.minutes.join('–')}{' '}
                  min
                </Text>
              </View>
            </JournalLeaf>
            <Button
              loading={busy}
              disabled={invalid}
              icon={ArrowRight}
              onPress={() => onAdventure(normalized)}
              style={styles.start}
            >
              Comenzar mi aventura
            </Button>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ya sé algo de inglés"
              disabled={busy || invalid}
              onPress={() => onAssessment(normalized)}
              style={({ pressed }) => [
                styles.placement,
                { borderColor: C.line, backgroundColor: pressed ? C.mint : C.white },
              ]}
            >
              <Route size={20} color={C.teal} />
              <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                <Text style={[styles.option, { color: C.ink }]}>Ya sé algo de inglés</Text>
                <Text style={[styles.detail, { color: C.muted }]}>
                  Seis preguntas para encontrar tu punto de partida.
                </Text>
              </View>
              <ChevronRight size={18} color={C.accent} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Explorar primero"
              accessibilityHint="Abre el cuaderno de viaje para elegir una actividad"
              disabled={busy || invalid}
              onPress={() => onClose(normalized)}
              style={({ pressed }) => [styles.explore, pressed && { opacity: 0.72 }]}
            >
              <Text style={[styles.exploreLabel, { color: C.teal }]}>Explorar primero</Text>
            </Pressable>
          </JournalLeaf>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    zIndex: 1,
    paddingHorizontal: 17,
    paddingVertical: 10,
  },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 17 },
  body: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: 18 },
  columns: { flexDirection: 'row', alignItems: 'center', maxWidth: 1070, gap: 28 },
  intro: { flex: 1, minWidth: 0, gap: 11 },
  title: { fontFamily: 'LoraBold', fontSize: 30, letterSpacing: -0.5 },
  copy: { fontFamily: 'Manrope', fontSize: 14, lineHeight: 21 },
  location: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: -2 },
  locationText: { fontFamily: 'ManropeBold', fontSize: 12 },
  choices: { flex: 1, minWidth: 0, borderWidth: 1, borderRadius: 18, gap: 11, padding: 15 },
  choiceTitle: { fontFamily: 'LoraBold', fontSize: 22 },
  departure: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 1,
    paddingTop: 10,
  },
  icon: {
    width: 41,
    height: 41,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  option: { fontFamily: 'ManropeBold', fontSize: 14 },
  detail: { fontFamily: 'Manrope', fontSize: 12, lineHeight: 17 },
  start: { minHeight: 48 },
  placement: {
    borderWidth: 1,
    borderRadius: 10,
    minHeight: 52,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  explore: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 10 },
  exploreLabel: { fontFamily: 'ManropeBold', fontSize: 14, textDecorationLine: 'underline' },
});
