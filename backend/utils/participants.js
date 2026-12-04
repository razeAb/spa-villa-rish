// Per-participant pricing. A service with minParticipants > 0 is priced per participant:
// the customer picks how many, between the minimum and the maximum, and pays price × count.
// maxParticipants 0 means "no limit set", capped at HARD_MAX so a typo can't charge for 500.
const HARD_MAX = 20;

const isPerParticipant = (service) => Number(service?.minParticipants) > 0;

const participantRange = (service) => {
  const min = Math.max(1, Math.floor(Number(service?.minParticipants) || 1));
  const max = Math.min(HARD_MAX, Math.floor(Number(service?.maxParticipants) || HARD_MAX));
  return { min, max: Math.max(min, max) };
};

// Returns the validated count, or null when it is out of range. Non-per-participant services: 1.
const resolveParticipants = (service, requested) => {
  if (!isPerParticipant(service)) return 1;
  const n = Number(requested);
  const { min, max } = participantRange(service);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
};

// For the admin form: blank/0/garbage -> 0 (off), else a whole number up to HARD_MAX.
const parseParticipantSetting = (value) => {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n > 0 ? Math.min(HARD_MAX, n) : 0;
};

module.exports = { HARD_MAX, isPerParticipant, participantRange, resolveParticipants, parseParticipantSetting };
