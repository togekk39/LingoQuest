import type { FollowupDefinition } from '@lingoquest/course-pack';

const original = {
  source: 'Aisha',
  when: 'Friday morning',
  place: 'front desk',
  material: 'symptom notes',
  condition: 'Check with the front desk if the notes are missing.',
};
const service = {
  source: 'Support',
  when: 'Saturday afternoon',
  place: 'support desk',
  material: 'recording sample',
  condition: 'Upload the sample if the file is too large.',
};
export const followup: FollowupDefinition = {
  version: 1,
  date: '2026-06-11',
  throat: {
    subject: 'Noah',
    issue: 'sore throat',
    onset: 'Tuesday',
    days: 2,
    frequency: null,
    ongoing: true,
    change: null,
    event: null,
  },
  head: {
    subject: 'Noah',
    issue: 'headache',
    onset: 'Wednesday',
    days: 1,
    frequency: null,
    ongoing: true,
    change: null,
    event: null,
  },
  cough: {
    subject: 'Noah',
    issue: 'cough',
    onset: 'Tuesday',
    days: 2,
    frequency: 'on and off at night',
    ongoing: true,
    change: 'sleeping better recently',
    event: 'coughed last night',
  },
  camera: {
    subject: 'camera',
    issue: 'shutting down',
    onset: 'Monday',
    days: 3,
    frequency: 'on and off',
    ongoing: true,
    change: null,
    event: 'stopped recording yesterday',
  },
  original,
  update: { ...original, source: 'Aisha · update', place: 'east desk' },
  service,
  collection: { ...service, source: 'Support · update', place: 'studio' },
  accounts: {
    throat: "I've had a sore throat since Tuesday. That's two days now.",
    head: "The headache started yesterday, on Wednesday. I've had it for one day.",
    log: 'Tuesday: cough. Wednesday: coughing all day. Last night: coughed once. Sleep: unknown.',
    pattern:
      "I've been coughing on and off at night for two days. I coughed last night, but I've been sleeping better recently.",
    booking:
      "Let's book a follow-up for Friday morning. Bring your symptom notes to the front desk. If the notes are missing, check with the front desk.",
    notice:
      'Original: Friday morning. Bring your symptom notes to the front desk. Update from Aisha: Check in at the east desk instead. The time and materials are the same. Ask for me when you arrive.',
    confusion: 'So I still check in at the front desk on Friday morning, right?',
    incident:
      'Camera log. Monday: problem started. Three days of shutting down on and off. Yesterday: stopped recording during the workshop. Still shutting down today.',
    service:
      'Bring a recording sample to the support desk on Saturday afternoon. If the file is too large, upload it.',
    collection:
      'Support update: Collect the camera at the studio instead of the support desk. Bring the sample to the studio. The time is the same.',
  },
};
