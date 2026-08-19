"use strict";

const assert = require("node:assert/strict");
const { validate, generateTickets, ballRange } = require("./lotto-core.js");

assert.equal(validate([7, 21, 34], 5), "");
assert.match(validate([7, 21], 5), /3개를 선택/);
assert.match(validate([7, 7, 34], 5), /서로 달라야/);
assert.match(validate([0, 21, 34], 5), /1부터 45/);
assert.match(validate([7, 21, 34], 101), /100게임/);

const wishes = [7, 21, 34];
const tickets = generateTickets(wishes, 100);
assert.equal(tickets.length, 100);
assert.equal(new Set(tickets.map((ticket) => ticket.join("-"))).size, 100);
for (const ticket of tickets) {
  assert.equal(ticket.length, 6);
  assert.equal(new Set(ticket).size, 6);
  assert.ok(ticket.every((number) => number >= 1 && number <= 45));
  assert.ok(wishes.every((number) => ticket.includes(number)));
  assert.deepEqual(ticket, [...ticket].sort((a, b) => a - b));
}

assert.deepEqual([1, 10, 11, 20, 21, 30, 31, 40, 41, 45].map(ballRange), [1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
console.log("모든 테스트를 통과했습니다.");
