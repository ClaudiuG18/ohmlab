import { test, expect } from "vitest";
import { decode, encode, factors } from "./calculator";
test("4.7k gold", () => {
  const r = decode([4, 7, 2, 10]);
  expect(r.value).toBe(4700);
  expect(r.min).toBeCloseTo(4465);
  expect(r.max).toBeCloseTo(4935);
});
test("102k precision", () =>
  expect(decode([1, 0, 2, 3, 1])).toMatchObject({ value: 102000, percent: 1 }));
test("TCR", () => expect(decode([1, 0, 2, 3, 1, 2]).ppm).toBe(50));
test("decimal comma", () => expect(encode("4,75", 1, 5)).toEqual([4, 7, 5, 1]));
test("silver", () => expect(encode("0.1", 0, 4)).toEqual([1, 0, 11]));
for (const raw of ["4.75", "0", "-1", "NaN", "1.2.3", "100000000000", "0.001"])
  test("reject " + raw, () => expect(encode(raw, 0, 4)).toBeNull());
for (const count of [4, 5, 6])
  test("round trip " + count + " bands", () => {
    const first = count === 4 ? 10 : 100;
    let checked = 0;
    for (let n = first; n < first * 10; n++)
      for (const j of factors.keys()) {
        const prefix = [...String(n).split("").map(Number), j];
        const r = decode([...prefix, 1, ...(count === 6 ? [2] : [])]);
        if (encode(String(r.value), 0, count)?.join() !== prefix.join())
          throw Error(String(r.value));
        checked++;
      }
    expect(checked).toBe(first * 9 * 12);
  });
