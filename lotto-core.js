(function (root) {
  "use strict";

  function secureRandomInt(max) {
    if (max <= 0) throw new RangeError("max must be greater than 0");
    if (!root.crypto?.getRandomValues) return Math.floor(Math.random() * max);

    const limit = Math.floor(0x100000000 / max) * max;
    const value = new Uint32Array(1);
    do root.crypto.getRandomValues(value); while (value[0] >= limit);
    return value[0] % max;
  }

  function validate(wishes, quantity) {
    if (!Array.isArray(wishes) || wishes.length !== 3) {
      return "희망번호 3개를 선택해주세요.";
    }
    if (wishes.some((number) => !Number.isInteger(number) || number < 1 || number > 45)) {
      return "희망 번호는 1부터 45까지의 정수로 입력해 주세요.";
    }
    if (new Set(wishes).size !== 3) return "희망 번호 3개는 서로 달라야 해요.";
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      return "구매 수량은 1게임부터 100게임까지 입력해 주세요.";
    }
    return "";
  }

  function generateTickets(wishes, quantity, randomInt = secureRandomInt) {
    const available = Array.from({ length: 45 }, (_, index) => index + 1).filter((number) => !wishes.includes(number));
    const tickets = [];
    const seen = new Set();

    while (tickets.length < quantity) {
      const pool = [...available];
      const randomNumbers = [];
      for (let index = 0; index < 3; index += 1) {
        const pickedIndex = randomInt(pool.length);
        randomNumbers.push(pool.splice(pickedIndex, 1)[0]);
      }
      const ticket = [...wishes, ...randomNumbers].sort((a, b) => a - b);
      const key = ticket.join("-");
      if (!seen.has(key)) {
        seen.add(key);
        tickets.push(ticket);
      }
    }
    return tickets;
  }

  function ballRange(number) {
    if (number <= 10) return 1;
    if (number <= 20) return 2;
    if (number <= 30) return 3;
    if (number <= 40) return 4;
    return 5;
  }

  const api = { validate, generateTickets, ballRange };
  root.LottoCore = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
