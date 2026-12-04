const { test } = require("node:test");
const assert = require("node:assert/strict");
const { resolveParticipants, participantRange, parseParticipantSetting, isPerParticipant } = require("./participants");

const bff = { minParticipants: 3, maxParticipants: 0 };

test("one price per booking when participant pricing is off", () => {
  assert.equal(isPerParticipant({ minParticipants: 0 }), false);
  assert.equal(resolveParticipants({ minParticipants: 0 }, undefined), 1);
  assert.equal(resolveParticipants({}, 7), 1);
});

test("BFF: minimum 3, no maximum set -> up to 20", () => {
  assert.deepEqual(participantRange(bff), { min: 3, max: 20 });
  assert.equal(resolveParticipants(bff, 3), 3);
  assert.equal(resolveParticipants(bff, 6), 6);
  assert.equal(resolveParticipants(bff, 2), null);
  assert.equal(resolveParticipants(bff, 21), null);
  assert.equal(resolveParticipants(bff, undefined), null);
  assert.equal(resolveParticipants(bff, 3.5), null);
});

test("a maximum set in the admin is enforced", () => {
  const svc = { minParticipants: 3, maxParticipants: 8 };
  assert.equal(resolveParticipants(svc, 8), 8);
  assert.equal(resolveParticipants(svc, 9), null);
});

test("admin values are cleaned", () => {
  assert.equal(parseParticipantSetting(""), 0);
  assert.equal(parseParticipantSetting("-2"), 0);
  assert.equal(parseParticipantSetting("3"), 3);
  assert.equal(parseParticipantSetting(99), 20);
});
