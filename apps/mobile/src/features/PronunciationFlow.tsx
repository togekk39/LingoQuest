import { PlaybackSpeedControl } from './PlaybackSpeedControl';
import { JournalLeaf } from '../Journal';
import { useTheme } from '../theme';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useOfflineSpeech } from './offlineSpeech';
import { ArrowRight, AudioLines, Info, Volume2 } from 'lucide-react-native';
import { api } from '../lib/api';
import { ErrorCard, useFeatureStyles, FlowFrame } from './FeatureUI';
import SpeakingPractice from './SpeakingPractice';
interface SpeechDrill {
  id: string;
  category: string;
  titleEs: string;
  textEn: string;
  tipEs: string;
}
export default function PronunciationFlow({ onClose }: { onClose: () => void }) {
  const { colors: palette } = useTheme();
  const s = useStyles();
  const f = useFeatureStyles();

  const [drills, setDrills] = useState<SpeechDrill[]>([]);
  const [category, setCategory] = useState('');
  const playback = useOfflineSpeech('home', 'pronunciation', category);
  const { playOffline, speechMessage, stop, speed } = playback;
  const [selected, setSelected] = useState<SpeechDrill | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  async function load() {
    setLoading(true);
    setError('');
    try {
      const response = await api<{ drills: SpeechDrill[] }>('/v1/pronunciation/drills');
      setDrills(response.drills);
      setCategory(response.drills[0]?.category ?? '');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No pudimos preparar tus prácticas.');
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
    return stop;
  }, [stop]);
  function leavePractice() {
    stop();
    setSelected(null);
  }
  if (selected)
    return (
      <SpeakingPractice
        text={selected.textEn}
        playback={playback}
        referenceContext={category}
        evidenceScope={{ source: 'drill', materialId: selected.category, itemId: selected.id }}
        onDone={leavePractice}
      />
    );
  const categories = drills.filter(
    (drill, index, list) => list.findIndex((item) => item.category === drill.category) === index,
  );
  const current = drills.filter((drill) => drill.category === category);
  return (
    <FlowFrame title="Encuentra tu voz" eyebrow="Escuchar · Practicar · Comparar" onClose={onClose}>
      <JournalLeaf compact kind="stamp" style={s.icon}>
        <AudioLines size={37} color={palette.teal} strokeWidth={1.5} />
      </JournalLeaf>
      <Text style={f.title}>Tu inglés tiene algo que decir.</Text>
      <Text style={f.body}>
        {drills.length || 40} pequeñas prácticas para explorar sonidos, ritmo y palabras. Lee cada
        frase y, si quieres, graba tu voz y vuelve a escucharla.
      </Text>
      <JournalLeaf compact kind="notebook" style={s.disclosure}>
        <Info color={palette.teal} size={19} />
        <Text style={[f.quiet, { flex: 1 }]}>
          En Android puedes grabarte sin conexión y comparar los sonidos. El reconocimiento del
          sistema o del navegador transcribe palabras y puede procesar el audio en línea. La
          pronunciación y la comunicación espontánea quedan sin verificar.
        </Text>
      </JournalLeaf>
      {!!speechMessage && (
        <Text accessibilityRole="alert" style={f.quiet}>
          {speechMessage}
        </Text>
      )}
      {loading && <ActivityIndicator color={palette.teal} size="large" />}
      {!!error && (
        <ErrorCard
          message={error}
          onRetry={() => {
            void load();
          }}
        />
      )}
      {!loading && !error && (
        <>
          <Text style={f.eyebrow}>Elige qué sonido explorar</Text>
          <View style={s.categories}>
            {categories.map((group) => (
              <Pressable
                accessibilityRole="tab"
                accessibilityState={{ selected: category === group.category }}
                key={group.category}
                onPress={() => {
                  stop();
                  setCategory(group.category);
                }}
                style={[s.category, category === group.category && s.activeCategory]}
              >
                <Text
                  style={[s.categoryText, category === group.category && { color: palette.teal }]}
                >
                  {group.titleEs}
                </Text>
              </Pressable>
            ))}
          </View>
          {current[0] && (
            <View style={s.tip}>
              <Text style={f.cardTitle}>{current[0].titleEs}</Text>
              <Text style={f.body}>{current[0].tipEs}</Text>
            </View>
          )}
          <View style={{ gap: 13 }}>
            <PlaybackSpeedControl speed={speed} />
            {current.map((drill, index) => (
              <JournalLeaf compact kind="postcard" key={drill.id} style={s.drill}>
                <View style={s.index}>
                  <Text style={s.indexText}>{String(index + 1).padStart(2, '0')}</Text>
                </View>
                <View style={{ flex: 1, gap: 5 }}>
                  <Text style={s.drillText}>{drill.textEn}</Text>
                  <Text style={f.quiet}>Lee y prueba a tu ritmo.</Text>
                </View>
                <View style={s.controls}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Escuchar: ${drill.textEn}`}
                    onPress={() => {
                      void playOffline(drill.textEn, { context: drill.category });
                    }}
                    style={s.control}
                  >
                    <Volume2 size={19} color={palette.teal} />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Practicar: ${drill.textEn}`}
                    onPress={() => {
                      stop();
                      setSelected(drill);
                    }}
                    style={[s.control, { backgroundColor: palette.primary }]}
                  >
                    <ArrowRight size={18} color="white" />
                  </Pressable>
                </View>
              </JournalLeaf>
            ))}
          </View>
          <Text style={[f.quiet, { textAlign: 'center', marginVertical: 8 }]}>
            Tu acento no es un error. La meta es comunicarte con claridad.
          </Text>
        </>
      )}
    </FlowFrame>
  );
}
export function useStyles() {
  const { colors: palette, tone } = useTheme();
  return StyleSheet.create({
    icon: {
      width: 82,
      height: 82,
      borderRadius: 26,
      backgroundColor: palette.mint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    disclosure: {
      flexDirection: 'row',
      gap: 12,
      borderWidth: 1,
      borderColor: tone('#D5E5D8', 'border'),
      borderRadius: 16,
      padding: 18,
      backgroundColor: tone('#EFF6EE', 'background'),
    },
    categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
    category: {
      minHeight: 44,
      borderWidth: 1,
      borderColor: tone('#DAE5DB', 'border'),
      borderRadius: 12,
      paddingVertical: 12,
      paddingHorizontal: 15,
      backgroundColor: tone('white', 'background'),
      justifyContent: 'center',
    },
    activeCategory: { backgroundColor: palette.mint, borderColor: tone('#86B8A0', 'border') },
    categoryText: { fontFamily: 'Manrope', fontSize: 12, color: palette.muted },
    tip: { gap: 11, paddingTop: 10, paddingBottom: 5 },
    drill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 13,
      padding: 17,
      backgroundColor: tone('white', 'background'),
      borderWidth: 1,
      borderColor: palette.line,
      borderRadius: 18,
    },
    index: { width: 32, alignItems: 'center' },
    indexText: { fontFamily: 'Outfit', fontSize: 19, color: tone('#94AD9A', 'text') },
    drillText: { fontFamily: 'Outfit', fontSize: 19, lineHeight: 27, color: palette.ink },
    controls: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', maxWidth: 96 },
    control: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 14,
      backgroundColor: tone('#EDF5EC', 'background'),
    },
  });
}
export { PronunciationFlow };
