import type {
  FormalListeningPlayback,
  ListeningItem,
  ListeningPlayback,
} from '@lingoquest/offline-engine';

const receipts = new Map<string, { context: string; playback: FormalListeningPlayback }>();
const receiptKey = ({ chapterId, activityId, attemptScope }: ListeningItem) =>
  JSON.stringify([chapterId, activityId, attemptScope]);

export function rememberListeningPlayback(item: ListeningItem, playback: FormalListeningPlayback) {
  const key = receiptKey(item);
  receipts.delete(key);
  receipts.set(key, { context: item.context, playback: { ...playback } });
  if (receipts.size > 64) {
    const oldest = receipts.keys().next();
    if (!oldest.done) receipts.delete(oldest.value);
  }
}

export async function verifyListeningPlayback(item: ListeningItem, proof: ListeningPlayback) {
  const receipt = receipts.get(receiptKey(item));
  if (!receipt || receipt.context !== item.context) return false;
  const { playback } = receipt;
  return (
    proof.chapterId === item.chapterId &&
    proof.activityId === item.activityId &&
    proof.phrase === item.phrase &&
    proof.chapterId === playback.chapterId &&
    proof.activityId === playback.activityId &&
    proof.phrase === playback.phrase &&
    proof.assetId === playback.assetId &&
    proof.revision === playback.revision &&
    proof.digest === playback.digest &&
    proof.runId === playback.runId &&
    proof.mode === playback.mode &&
    proof.rate === playback.rate
  );
}
