const revisedReviewExercises = new Set([
  'hong-kong-repair-rank-fact',
  'hong-kong-confirm-rank-fact',
  'hong-kong-repair-interview-fact',
  'hong-kong-confirm-interview-fact',
  'hong-kong-repair-reason-order',
  'hong-kong-confirm-reason-order',
  'hong-kong-repair-notice-fact',
  'hong-kong-confirm-notice-fact',
]);

export function revisedHongKongReview(exerciseId: string, version?: string) {
  const [chapterId, revision] = version?.split(':') ?? [];
  return (
    chapterId === 'new-york' && Number(revision) > 20 && revisedReviewExercises.has(exerciseId)
  );
}

export function supersededHongKongReview(exerciseId: string, version: string) {
  return version === 'new-york:20' && revisedReviewExercises.has(exerciseId);
}
