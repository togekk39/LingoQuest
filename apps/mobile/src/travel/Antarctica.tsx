import React, { useEffect, useState } from 'react';
import { View, TextInput } from 'react-native';
import { route, type Expedition, type TravelChapter } from '@lingoquest/offline-engine';
import { api, localSettings, type Progress } from '../lib/api';
import { JournalLeaf } from '../Journal';
import { useTheme } from '../theme';
import { Button, Heading, Label } from '../ui';
import { B2Exit } from './B2Exit';

export function ExpeditionLog({
  book,
  study,
  step,
}: {
  book: Expedition;
  study: boolean;
  step: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const report = step === 'antarctica-report-final-journal-free';
  const revision = step === 'antarctica-revision';
  return (
    <JournalLeaf compact style={{ gap: 8 }} testID="expedition-log">
      <Label>
        {study ? 'Caso de Estudio · sin cambios en la historia' : 'Bitácora de Inez · 6 de marzo'}
      </Label>
      <Label>Visitors must stay on the marked route. Only the lead guide can clear it.</Label>
      {book.plan && (
        <Label>
          {book.plan === 'visit' ? 'A · Visita condicionada' : 'B · Sesión a bordo'} · El 6 de marzo
          se aplazó el desembarco.
        </Label>
      )}
      {book.objection && (step === 'antarctica-reply' || report) && (
        <Label>
          {book.objection} {book.reply}
        </Label>
      )}
      {book.record && <Label>Radio · Inez · {book.record}</Label>}
      {book.outcome && (
        <Label>
          {book.outcome === 'visit'
            ? '12:00 · Visita autorizada por la ruta señalizada'
            : '12:00 · Sesión a bordo del barco'}
        </Label>
      )}
      {revision && <Label>Tu primer aviso · {book.handover}</Label>}
      {report && (
        <Label>
          6 de marzo · The field team reported that snowfall covered some markers. Sam recommended a
          delay. Inez requested an update before the briefing. A forecast cannot grant permission.
          Deja una línea en blanco entre los párrafos.
        </Label>
      )}
      {book.report && !report && (
        <>
          <Button variant="ghost" onPress={() => setExpanded(!expanded)}>
            {expanded ? 'Ocultar mi informe' : 'Consultar mi informe'}
          </Button>
          {expanded && <Label>{book.report}</Label>}
        </>
      )}
    </JournalLeaf>
  );
}

function PersonalMessage({ user }: { user: string }) {
  const key = 'earlierSelf.' + user;
  const [value, setValue] = useState('');
  const [saved, setSaved] = useState('');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const { colors } = useTheme();
  useEffect(() => {
    void localSettings.get(key, '').then((text) => {
      setValue(text);
      setSaved(text);
      setReady(true);
    });
  }, [key]);
  async function persist(text: string) {
    setReady(false);
    try {
      await localSettings.set(key, text);
      setSaved(text);
      setValue(text);
      setError(false);
    } catch {
      setError(true);
    } finally {
      setReady(true);
    }
  }
  return (
    <View style={{ gap: 10 }}>
      <Label>
        Para quien eras al empezar el viaje. Puedes decirlo en voz alta sin grabar o escribirlo. Es
        privado, sin nota. Solo se guarda aquí si eliges hacerlo. Puedes volver a leerlo y editarlo
        al repetir el final.
      </Label>
      <TextInput
        multiline
        maxLength={1200}
        editable={ready}
        accessibilityLabel="Mensaje para mi yo de antes"
        value={value}
        onChangeText={setValue}
        style={{
          borderWidth: 1,
          borderColor: colors.teal,
          borderRadius: 12,
          padding: 12,
          minHeight: 105,
          fontSize: 16,
          color: colors.ink,
          textAlignVertical: 'top',
        }}
      />
      <Button
        variant="secondary"
        disabled={!ready || !value.trim() || saved === value}
        onPress={() => void persist(value)}
      >
        Guardar solo en este dispositivo
      </Button>
      {saved !== '' && (
        <>
          <Label>
            {value === saved
              ? 'Mensaje guardado en este dispositivo.'
              : 'Tienes cambios sin guardar.'}
          </Label>
          <Button variant="ghost" disabled={!ready} onPress={() => void persist('')}>
            Borrar mi mensaje
          </Button>
        </>
      )}
      {error && <Label>No pudimos guardar el cambio. Vuelve a intentarlo.</Label>}
    </View>
  );
}
export function Epilogue({
  scene,
  chapter,
  back,
  review,
  open,
}: {
  scene: string;
  chapter: TravelChapter;
  back: () => void;
  review: () => void;
  open: (id: string) => void;
}) {
  const [progress, setProgress] = useState<Progress>();
  const [memory, setMemory] = useState('');
  const [choose, setChoose] = useState(false);
  const [later, setLater] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    void api<Progress>('/v1/me/progress')
      .then(setProgress)
      .catch(() => setFailed(true));
  }, [scene]);
  const completed = route.filter((r) => progress?.travelStamps?.[r.id]);
  const earlier = completed.filter((r) => r.id !== 'antarctica');
  const unfinished = route.find((r) => !progress?.travelStamps?.[r.id]);
  const forms = chapter.b2Forms;
  if (failed) return <Label>No pudimos consultar tu progreso local.</Label>;
  if (!progress || !forms) return null;
  if (scene === 'ice-memory')
    return earlier.length ? (
      <View style={{ gap: 6 }}>
        <Button variant="secondary" onPress={() => setChoose(!choose)}>
          Elegir un destino que completé
        </Button>
        {choose &&
          earlier.map((r) => (
            <Button
              key={r.id}
              variant="ghost"
              onPress={() => {
                setMemory(r.name);
                setChoose(false);
              }}
            >
              {r.name}
            </Button>
          ))}
        {!!memory && (
          <Label>Tu recuerdo de {memory} · What would you like to tell us about that day?</Label>
        )}
      </View>
    ) : (
      <Label>Think of a moment on this ship that you want to remember.</Label>
    );
  if (scene === 'ice-thanks') return <PersonalMessage user={progress.user.id} />;
  if (scene === 'antarctica-b2-check-finished')
    return (
      <View style={{ gap: 8 }}>
        {later ? (
          <Label>Puedes volver desde la tarjeta de la Antártida en el mapa.</Label>
        ) : (
          <>
            <Button variant="secondary" onPress={() => setLater(true)}>
              Evaluarme después
            </Button>
            <B2Exit forms={forms} />
          </>
        )}
      </View>
    );
  if (scene !== 'ice-homecoming') return null;
  return (
    <View style={{ gap: 12 }} testID="world-finish">
      <Heading>
        {completed.length} de {route.length} destinos completados
      </Heading>
      {!!unfinished && (
        <Button variant="secondary" onPress={() => open(unfinished.id)}>
          {'Continuar en ' + unfinished.name}
        </Button>
      )}
      <Button onPress={back}>Volver al mapa</Button>
      <Button variant="secondary" onPress={review}>
        Repasar lo pendiente
      </Button>
      <B2Exit forms={forms} />
    </View>
  );
}
