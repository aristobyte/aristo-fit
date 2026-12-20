import type { Diagram } from "./Diagram";
export function weights(d: Diagram) {
  const { family: f, i, end: b } = d;
  const smith = f.startsWith("smith");
  if (smith) d.smith();
  switch (f) {
    case "goblet":
      if (i === 1) {
        d.base("squat");
        if (b) d.torso([72, 42], [72, 57], [72, 85]);
        d.stance(b ? 28 : 20, 31);
        d.symmetric([85, b ? 75 : 57], [74, b ? 94 : 76]);
      }
      if (i === 2) d.hold();
      d.db(d.body[6], true);
      break;
    case "chest":
    case "inclineDB":
    case "bench":
    case "smithBench": {
      const floor = f === "chest",
        db = floor || f === "inclineDB",
        incline = (smith && i === 1) || (f === "inclineDB" && i === 0);
      const x = incline ? 47 : 42,
        y = floor ? 105 : incline ? 62 : 80;
      d.torso([x - 15, y - (incline ? 11 : 0)], [x, y], [77, floor ? 105 : 80]);
      d.legs(floor ? [94, 80] : [105, 83], [110, 112]);
      if (!floor) {
        d.pad(incline ? "M25 57L77 90H97" : "M18 90H97");
        d.line("M32 89V116H91V90");
      }
      const close = smith ? i === 2 : (i === 1 && !db) || (floor && i === 3);
      const spread = close ? 9 : 18;
      d.arms(
        [x + spread, y - (b ? 19 : 2)],
        [x + (b ? spread - 4 : spread), y - (b ? 40 : 21)],
        [x - spread, y - (b ? 19 : 2)],
        [x - (b ? spread - 4 : spread), y - (b ? 40 : 21)],
      );
      if (db && i === 2)
        d.arms(d.body[5], d.body[6], [x - 17, y - (b ? 1 : 20)], [x - 15, y - (b ? 22 : 41)]);
      if (db) d.weights(i === 1);
      else {
        d.bar(d.body[6][1], smith ? 55 : 39, smith ? 72 : 46);
        if (!smith && i === 2) d.hold(114, 29);
      }
      break;
    }
    case "curl":
    case "barCurl":
    case "hammer": {
      const cross = f === "hammer" && i === 0,
        seated = f === "hammer" && i === 2;
      const reverse = f === "curl" ? i === 3 : f === "barCurl" && i === 2;
      if (seated) {
        d.torso([72, 34], [72, 49], [72, 80]);
        d.stance(19, 23);
        d.seat(72, 90);
      }
      const y = seated ? 68 : 58;
      d.symmetric(
        [reverse ? 95 : 89, y],
        [b ? (reverse ? 101 : 94) : reverse ? 100 : 91, y + (b ? -19 : 18)],
      );
      if (cross) d.arms([91, 55], b ? [75, 40] : [93, 75], [54, 55], [51, 76]);
      if ((f === "curl" && i === 2) || (f === "hammer" && i === 1))
        d.arms(d.body[5], d.body[6], [55, 58], b ? [53, 76] : [50, 39]);
      if (f === "barCurl") d.bar(d.body[6][1], 48, 72, i === 1);
      else d.weights(f === "hammer" || i === 1);
      if (reverse) d.arrow(118, 39, 0, 20);
      break;
    }
    case "overhead":
    case "barPress":
      d.facing = true;
      if (f === "barPress") {
        d.bar(d.body[6][1]);
        if (i) d.hold(13, 59);
      } else {
        if (i === 1) d.arms(d.body[5], d.body[6], b ? [47, 50] : [58, 30], b ? [47, 32] : [57, 12]);
        if (i === 3) d.legs([92, 92], [99, 113], [54, 97], [46, 112]);
        d.weights(i === 2);
      }
      break;
    case "raise":
      if (!b && i === 0) d.symmetric([93, 55], [102, 72]);
      d.facing = true;
      if (i === 1) d.arms(d.body[5], d.body[6], [57, 57], [60, 75]);
      if (i === 2) d.symmetric(b ? [93, 36] : [85, 56], b ? [108, 29] : [86, 75]);
      d.weights(i === 2);
      break;
    case "row":
    case "barRow":
    case "smithRow":
      d.base(f === "row" ? "row" : "barRow");
      if (!b) {
        d.arms([96, 73], [101, 92]);
        d.legs([78, 91], [70, 113]);
      }
      if (f === "row") {
        if (i === 1) d.arms(d.body[5], d.body[6], b ? [99, 73] : [73, 41], b ? [102, 92] : [81, 60]);
        if (i === 3) d.hold();
        d.weights(i === 2);
      } else d.bar(d.body[6][1], smith ? 55 : 43);
      if (i === (f === "row" ? 2 : 1)) d.arrow(115, 86, 0, -23);
      break;
    case "smithHinge":
      d.base("barHinge");
      if (i === 1) {
        d.line("M14 86h35M95 86h34");
        if (b) {
          d.torso([93, 39], [84, 51], [57, 74]);
          d.arms([84, 68], [84, 86]);
        }
      }
      if (i === 2) d.legs(d.body[3], d.body[4], [48, 94], [34, 112]);
      d.bar(d.body[6][1], 55);
      break;
    case "smith":
    case "squatBar": {
      const split = smith && (i === 1 || i === 2);
      d.base(split ? "lunge" : "squat");
      if (split && i === 1 && !b) d.legs([91, 91], [99, 113], [52, 92], [29, 112]);
      if (split && i === 2) d.arrow(56, 74, -26, 0);
      if (i === 3) {
        d.stance(b ? 28 : 19, 32);
        if (b) d.torso([72, 40], [72, 55], [72, 85]);
        d.facing = true;
      }
      if (!smith && i === 1) {
        d.pad("M29 97H71");
        d.line("M32 99V115H68V99");
      }
      if (!smith && i === 2) d.hold(11, 19);
      const [x, y] = d.body[1];
      d.arms([x + 18, y + 13], [x + 23, y - 3], [x - 19, y + 13], [x - 23, y - 3]);
      d.bar(y - 3, smith ? 55 : 47);
      break;
    }
    case "step":
      d.line("M78 116V91H130V116Z");
      d.pad("M78 91H130");
      d.torso([b ? 96 : 77, b ? 9 : 25], [b ? 96 : 75, b ? 24 : 40], [b ? 96 : 71, b ? 53 : 71]);
      d.legs(b ? [97, 70] : [94, 62], [98, 86], b ? [80, 73] : [54, 92], b ? [79, 97] : [49, 113]);
      d.symmetric([90, 56], [94, 75]);
      if (b) d.arms([111, 41], [114, 60], [81, 41], [78, 60]);
      if (i) d.arrow(32, 60, 27, 0);
      else {
        d.facing = false;
        d.arrow(42, 65, 0, -27);
      }
      d.weights(true);
      break;
    case "trap": {
      const y = b ? 76 : i ? 105 : 94;
      if (!b) d.torso([88, i ? 54 : 43], [81, y - 37], [55, i ? 85 : 79]);
      d.legs(b ? [83, 90] : [91, 90], [85, 113], b ? [61, 90] : [67, 88], [58, 113]);
      d.arms([91, y - 19], [94, y], [56, y - 19], [51, y]);
      d.line(`M50 ${y}l-20 5 19 6h46l20 -6 -20 -6Z`);
      d.plate([26, y + 5]);
      d.plate([119, y + 5]);
      if (!i) d.line(`M48 ${y + 11}v-12h9M95 ${y + 11}v-12h-9`, 6, undefined, d.front);
      break;
    }
    default:
      return false;
  }
  return true;
}
