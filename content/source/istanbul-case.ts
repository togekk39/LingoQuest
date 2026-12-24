import { spokenClock } from '@lingoquest/contracts';
import type { LodgingDefinition, LodgingBranch } from '@lingoquest/course-pack';
const double = { room: 'double', guests: 2, nights: 2, price: 'original' } as const;
export const lodging: LodgingDefinition = {
  version: 1,
  booking: { ...double, reference: 'BQ-27', status: 'confirmed', before: 960 },
  timeline: {
    arrival: 900,
    discovery: 910,
    report: 915,
    witness: 'player',
    background: 'unpacking',
    issue: 'leak in the ceiling',
    impact: 'cannot use the room',
  },
  inquiries: {
    repair: 'We cannot repair your room today.',
    double: 'Another double room is available here.',
    nights: 'The hotel nearby can offer both nights.',
    fee: 'Neither hotel will charge an extra fee.',
  },
  offers: {
    single: {
      room: 'single',
      guests: 1,
      nights: 1,
      price: 'original',
      location: 'here',
      available: 920,
    },
    here: { ...double, location: 'here', available: 950 },
    nearby: { ...double, location: 'nearby', available: 940 },
  },
  counters: {
    here: {
      condition: 'wait in the lobby',
      commitment: { owner: 'Deniz', action: 'store your bags', by: 945, status: 'promised' },
      pending: 'receipt',
    },
    nearby: {
      condition: 'walk to the other hotel',
      commitment: {
        owner: 'Deniz',
        action: 'send the address and directions',
        by: 930,
        status: 'promised',
      },
      pending: 'receipt',
    },
  },
};
export const branches: LodgingBranch[] = ['here', 'nearby'];
export const bookingLetter =
  'Booking BQ-27 · Confirmed. One double room for two guests for two nights. Original price.';
export const notice =
  'Reception · A leak was reported. You cannot use the wet room. We need to check the ceiling.';
export const policy =
  'Hotel policy · For a wet room, offer a replacement for all guests and all nights at no extra cost before four. For a missing key, send a key. A refund is possible after a day.';
export const availability =
  'Single here for one guest and one night at three twenty. Double here for two nights at three fifty. Double nearby for two nights at three forty. Original price for the doubles.';
export const originalComplaint =
  'We reported a leak. We cannot use the room. We need another double room for two nights at the original price.';
export function writtenReply(b: LodgingBranch) {
  const offer = lodging.offers[b],
    promise = lodging.counters[b].commitment;
  return (
    'Deniz · Room change confirmed. A double room ' +
    offer.location +
    ' for two nights at the original price. It will be ready at ' +
    spokenClock(offer.available) +
    '. I will ' +
    promise.action +
    ' by ' +
    spokenClock(promise.by) +
    '. The receipt is still pending.'
  );
}
