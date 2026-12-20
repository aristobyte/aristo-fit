import type { Diagram } from "./Diagram";
export function bodyweight(d: Diagram) {
  const { family: f, i, end: b, body: p } = d;
  switch (f) {
    case "squat":
      if (i === 1) d.hold();
      if (i === 2) {
        d.stance(b ? 28 : 20, 31);
        d.symmetric(b ? [96, 65] : [91, 55], b ? [76, 53] : [76, 41]);
        if (b) d.torso([72, 38], [72, 53], [72, 85]);
      }
      if (i === 3) d.tempo();
      if (i === 4) {
        if (b) d.torso([83, 32], [77, 46], [60, 76]);
        d.legs(b ? [85, 89] : [78, 91], [76, 113]);
        d.arms(b ? [97, 49] : [92, 43], b ? [116, 49] : [110, 48]);
      }
      break;
    case "lunge":
    case "dbLunge":
      if (i === 0) d.arrow(49, 92, -27, 0);
      else if (i === 1 && f === "lunge") d.arrow(103, 73, 28, 0);
      else {
        if (!b) d.legs([90, 90], [99, 113], [51, 91], [29, 112]);
        if (i === 3) {
          d.arrow(103, 69, 28, -5);
          d.arms([96, p[1][1] + 14], [110, p[1][1] - 1], [52, p[1][1] + 12], [50, p[1][1] + 30]);
        }
        if (i === 4) d.hold();
      }
      if (f === "dbLunge") d.weights();
      break;
    case "hinge":
    case "dbHinge":
    case "barHinge":
      if (!b && i === 0) d.arms([54, 54], [70, 68]);
      if (f === "hinge" && i === 1) d.arms(b ? [73, 42] : [52, 36], b ? [94, 41] : [68, 23]);
      if ((f === "hinge" && i === 2) || (i === 1 && f === "dbHinge"))
        d.legs(p[3], p[4], [51, 94], [37, 112]);
      if (i === 3) d.line("M42 20V116h-22", 8);
      if (f === "dbHinge") d.weights();
      if (f === "barHinge") {
        d.bar(p[6][1]);
        if (i) d.hold();
      }
      break;
    case "calf":
      if (!b) d.stance(6, 6);
      if (i === 1) {
        d.torso([79, b ? 26 : 32], [76, b ? 41 : 47], [67, b ? 71 : 77]);
        d.legs([90, b ? 87 : 91], [75, b ? 107 : 113]);
      }
      if (i === 2) d.legs(p[3], p[4], [58, 87], [37, 83]);
      if (i === 3) d.hold();
      if (b) d.line("M78 106l8 8", 6);
      break;
    case "bridge":
      if (i === 1) d.hold(63, 38);
      if (i === 2) d.legs(p[3], p[4], [81, 72], [94, 111]);
      if (i === 3) {
        d.legs(p[3], p[4], b ? [70, 57] : [83, 78], b ? [98, 58] : [105, 111]);
        d.arrow(110, 69, 0, -23);
      }
      break;
    case "side":
      if (!b) d.stance(18, 42);
      if (i === 1) {
        if (b) {
          d.torso([87, 31], [87, 46], [87, 77]);
          d.legs([108, 91], [112, 113], [57, 95], [28, 113]);
        }
        d.arrow(50, 63, 29, 0);
      }
      if (i === 2) d.hold();
      break;
    case "press":
    case "kneePress":
      if (i === 1) {
        d.arrow(57, 48, 22, 0);
        d.arrow(126, 48, -22, 0);
      }
      if (i === 1)
        d.arms(
          [p[1][0] - (b ? 19 : 4), b ? 97 : 87],
          [p[1][0] - 12, 113],
          [p[1][0] - (b ? 15 : 0), b ? 90 : 84],
          [p[1][0] - 6, 105],
        );
      if (i === 2) d.tempo(72, 28);
      if (i === 3) d.hold(72, 28);
      break;
    case "plank":
      if (i === 1) d.legs(p[3], p[4], [47, 90], [19, 87]);
      if (i === 2) {
        d.arrow(14, 79, 23, 0);
        if (b) d.legs([49, 99], [26, 106]);
      }
      break;
    case "climber":
      if (i === 0) d.tempo(78, 25);
      if (i === 1) {
        d.arrow(59, 97, 26, -18);
        if (b) d.legs([91, 83], [71, 100], p[7], p[8]);
      }
      if (i === 2) {
        d.arrow(72, 87, 20, 20);
        if (b) d.legs([101, 106], [75, 111], p[7], p[8]);
      }
      if (i === 3) d.hold(78, 25);
      break;
    case "bird":
      if (i === 1) d.hold(73, 24);
      if (i === 2) {
        d.arrow(124, 44, -18, -17);
        if (b) d.arms([109, 48], [129, 35], p[9], p[10]);
      }
      break;
    case "dead":
      if (i === 1) {
        d.legs(b ? [95, 85] : [78, 75], b ? [116, 105] : [106, 80], [71, 73], [100, 73]);
        d.arms(b ? [19, 91] : [39, 86], b ? [8, 72] : [41, 68], [36, 83], [36, 62]);
      }
      if (i === 2) d.hold(68, 31);
      break;
    case "march":
      if (!b) d.arms([94, 54], [103, 37], [51, 55], [60, 71]);
      if (i === 1) {
        if (b) d.legs([96, 59], [97, 85], p[7], p[8]);
        d.arrow(112, 91, 0, -25);
      }
      if (i === 2) {
        d.legs([90, 88], [102, 111], [56, 90], [40, b ? 99 : 111]);
        d.arms([93, 53], b ? [109, 37] : [107, 63], [53, 53], [39, 68]);
      }
      if (i === 3) {
        d.speed();
        d.legs([91, 83], [86, 107], [62, 92], [42, b ? 79 : 102]);
      }
      if (i === 4) d.hold();
      break;
    case "jack":
      if (i === 0) d.legs(p[3], p[4], [65, 93], [62, 113]);
      if (i === 1) {
        d.arrow(15, 91, 0, -22);
        if (b) d.stance(16, 30, 104);
      }
      if (i === 2) d.symmetric(b ? [94, 43] : [88, 54], b ? [118, 44] : [95, 71]);
      if (i === 3) {
        d.arrow(96, 83, 18, 0);
        d.arrow(117, 83, 18, 0);
      }
      break;
    case "punch":
      if (i === 1) {
        d.arms([90, 53], [87, 31], b ? [95, 47] : [57, 53], b ? [118, 44] : [71, 37]);
        d.arrow(34, 68, 22, -13);
      }
      if (i === 2) {
        d.arms(
          b ? [91, 57] : [97, 43],
          b ? [87, 37] : [120, 41],
          b ? [96, 48] : [58, 56],
          b ? [118, 48] : [74, 39],
        );
        d.arrow(104, 24, 24, 0);
      }
      if (i === 3) {
        d.speed();
        d.arms([93, 44], b ? [119, 42] : [97, 33], [85, 54], b ? [92, 37] : [109, 54]);
      }
      break;
    case "reach":
      if (!b && i === 0) d.symmetric([97, 49], [117, 57]);
      if (i === 1) d.arms(p[5], p[6], [55, 58], [53, 77]);
      if (i === 2) {
        if (b) {
          d.torso([91, 32], [85, 47], [72, 78]);
          d.arms([104, 61], [104, 80], [76, 24], [96, 10]);
        } else d.arms([90, 55], [91, 74], [54, 25], [57, 6]);
      }
      break;
    case "rock":
      if (!b) d.arms([107, 79], [115, 102]);
      if (i === 1) d.legs(p[3], p[4], [62, 70], [37, 68]);
      if (i >= 2) {
        d.arms(b ? [96, 101] : [111, 77], b ? [119, 111] : [124, 98]);
        if (b) d.torso([87, 103], [73, 99], [37, 96]);
        if (i === 3) {
          d.arrow(117, 82, 16, -14);
          if (b) d.arms([94, 90], [115, 79]);
        }
      }
      break;
    case "wall":
      d.line("M38 14V116", 8);
      if (i === 1) d.hold(111, 24);
      if (i === 2) {
        if (b) {
          d.torso([50, 32], [50, 47], [50, 78]);
          d.legs([79, 89], [85, 113]);
          d.arms([69, 51], [89, 51]);
        }
        d.arrow(18, 43, 0, 15);
      }
      if (i === 3) d.arms(b ? [68, 42] : [70, 41], b ? [81, 25] : [91, 41]);
      break;
    case "kick":
      if (!b) d.legs(p[3], p[4], [70, 89], [43, 94]);
      if (i === 1) d.hold(73, 21);
      if (i === 2) d.legs(b ? [33, 57] : [47, 82], b ? [6, 56] : [21, 82], [60, 87], [33, 88]);
      if (i === 3) d.arrow(16, 41, 0, -16);
      break;
    case "crunch":
      if (!b) d.arms([54, 101], [75, 96]);
      if (i === 1) {
        d.arms([48, b ? 66 : 86], [29, b ? 72 : 100]);
        d.legs([94, 80], [110, 111], b ? [67, 73] : [81, 76], b ? [96, 71] : [100, 110]);
      }
      if (i === 2) d.hold(70, 39);
      if (i === 3) {
        d.arms([58, 103], [68, 87]);
        if (b) d.torso([23, 90], [37, 95], [71, 105]);
      }
      break;
    case "skate":
      if (!b) d.arms([87, 60], [67, 51], [51, 57], [34, 68]);
      if (i === 1) {
        if (b) d.legs(p[3], p[4], [58, 96], [35, 82]);
        d.hold();
      }
      if (i === 2) {
        d.arrow(115, 89, 0, 14);
        d.arrow(126, 89, 0, 14);
      }
      if (i === 3) {
        if (!b) d.stance(16, 37);
        d.arrow(31, 71, 29, 0);
      }
      break;
    default:
      return false;
  }
  return true;
}
