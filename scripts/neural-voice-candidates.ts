import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { VoiceAsset } from '@lingoquest/course-pack';

export type VoiceRequest = {
  chapterId: string;
  activityId: string;
  purpose: string;
  text: string;
  characterId: string;
  context?: string;
  recordingContext?: string;
  pronunciationContext?: string;
  historicalSha256?: string;
  historicalEngine?: string;
  historicalModelVersion?: string;
};

type Clip = {
  status: 'candidate';
  asset: VoiceAsset;
  normalizedText: string;
  phonemes: string;
  audio: {
    durationSeconds: number;
    peakDbfs: number;
    rmsDbfs: number;
    sampleRateHz: number;
    bitrate: string;
  };
};

type Candidate = {
  version: string;
  assets: Record<string, Clip>;
  requirements: (VoiceRequest & { assetId?: string; error?: string })[];
};

type Rendered = { id: string; clip: Clip; dir: string };

export type VerifiedVoiceQuality = Omit<Clip, 'asset' | 'status'> & {
  sha256: string;
  voiceProfileId: string;
  voiceId: string;
  status: 'automated-verified';
  listeningReview: 'pending';
};

function hasVerifiedSignal({ asset, normalizedText, phonemes, audio }: Clip) {
  return (
    asset.engine === 'kokoro-onnx' &&
    normalizedText &&
    phonemes &&
    audio.sampleRateHz === 24000 &&
    audio.bitrate === '48k' &&
    audio.durationSeconds >= 0.12 &&
    audio.durationSeconds <= 120 &&
    audio.peakDbfs < 0 &&
    audio.peakDbfs >= -32 &&
    audio.rmsDbfs >= -45 &&
    audio.rmsDbfs <= -8
  );
}

export const recordingKey = ({ asset, phonemes }: Clip) =>
  JSON.stringify([
    asset.profileId,
    asset.characterId,
    asset.modelVersion,
    asset.lexiconVersion,
    phonemes,
  ]);

export const readJson = async (input: URL | string): Promise<unknown> =>
  JSON.parse(await readFile(input, 'utf8'));

export const requestKey = (request: VoiceRequest) =>
  JSON.stringify([
    request.chapterId,
    request.activityId,
    request.text,
    request.characterId,
    request.purpose,
    request.context ?? '',
    request.recordingContext ?? '',
    request.pronunciationContext ?? '',
  ]);

export async function loadVoiceCandidates(candidateDirs: string[]) {
  const rendered = new Map<string, Rendered>();
  const recordings = new Map<string, Rendered>();
  for (const dir of candidateDirs) {
    const report = (await readJson(join(dir, 'candidate-manifest.json'))) as Candidate;
    assert.equal(report.version, 'v1', 'Unexpected renderer version');
    for (const outcome of report.requirements) {
      if (!outcome.assetId || outcome.error) continue;
      const clip = report.assets[outcome.assetId];
      assert.ok(clip, 'Candidate report refers to a missing asset');
      if (!hasVerifiedSignal(clip)) continue;
      const render = { id: outcome.assetId, clip, dir };
      rendered.set(requestKey(outcome), render);
      const signature = recordingKey(clip);
      const existing = recordings.get(signature);
      if (
        !existing ||
        Math.abs(clip.audio.rmsDbfs + 22) < Math.abs(existing.clip.audio.rmsDbfs + 22)
      )
        recordings.set(signature, render);
    }
  }
  return { rendered, recordings };
}
