import type { Diagram } from "./Diagram";
import type { Point } from "./base";
export function cables(d: Diagram) {
  const { family: f, i, end: b } = d;
  const half = () => {
    d.torso([72, 39], [72, 54], [72, 85]);
    d.legs([99, 86], [98, 113], [61, 111], [34, 112]);
  };
  const split = () => d.legs([95, 88], [101, 113], [53, 95], [37, 112]);
  let anchor: Point = [132, 9];
  switch (f) {
    case "cableRow":
      d.seat(41, 106);
      d.pad("M100 110l7 -21");
      d.line("M21 117H133");
      anchor = [132, 76];
      if (i) {
        d.arms(b ? [23, 75] : [60, 60], b ? [58, 69] : [81, 55], [51, 85], b ? [59, 87] : [83, 78]);
        d.line(`M${d.body[6]}L${d.body[10]}`, 6, undefined, d.front);
      }
      break;
    case "triceps":
      if (!i) {
        d.arms(d.body[5], d.body[6], [55, 58], b ? [48, 78] : [75, 51]);
        d.cable(anchor, d.body[10]);
        d.dot(d.body[10]!);
      } else d.line(`M${d.body[6]}m-15 0h30`, 5, undefined, d.front);
      break;
    case "bicep":
      d.base("curl");
      d.facing = true;
      anchor = [130, 111];
      if (i === 2) d.arms(d.body[5], d.body[6], [56, 56], [55, 76]);
      else if (i === 1) {
        d.cable(anchor, d.body[10]);
        d.grip(d.body[10], true);
      } else {
        d.bar(d.body[6][1], 34, 72, i === 3);
        if (i === 4) d.arrow(26, 37, 0, 20);
      }
      break;
    case "fly":
    case "push": {
      const fly = f === "fly",
        single = fly ? i === 3 : i === 1;
      anchor = [10, fly ? [42, 9, 108, 52][i] : 48];
      const y = fly ? [43, 65, 21, 49][i] : 45;
      if (fly) {
        d.symmetric(b ? [93, y] : [101, 40], b ? [76, y] : [119, 40]);
        if (!single) {
          d.tower(134);
          d.cable([134, anchor[1]], d.body[6]);
          d.cable(anchor, d.body[10]);
          d.grip(d.body[10], true);
        } else d.arms(b ? [66, 51] : [101, 40], b ? [48, 51] : [119, 40], [55, 57], [56, 74]);
      } else {
        d.arms(b ? [92, 43] : [56, 56], b ? [116, 45] : [77, 48]);
        if (!single) d.arms(d.body[5], d.body[6], b ? [88, 37] : [49, 50], b ? [108, 39] : [67, 43]);
        if (single) d.arms(d.body[5], d.body[6], [52, 52], [41, 69]);
        if (i === 2) split();
      }
      if (fly && !single) {
        d.tower(10);
        d.grip(d.body[6], true);
        return true;
      }
      break;
    }
    case "face":
    case "anti": {
      const face = f === "face";
      if (i === 1) half();
      if (i === 2) {
        if (face) {
          d.base("extension");
          d.seat(47, 94);
        } else split();
      }
      const [x, y] = d.body[1];
      anchor = face ? [132, 17] : [11, y];
      if (face) {
        d.arms(
          b ? [x + 13, y + 11] : [x + 20, y - 5],
          b ? [x + 14, y - 11] : [x + 40, y - 12],
          [x - 8, y + 12],
          b ? [x + 1, y - 9] : [x + 27, y - 9],
        );
        d.cable(anchor, d.body[10]);
      } else d.arms(b ? [x + 20, y + 3] : [x + 12, y + 18], b ? [x + 43, y + 4] : [x + 12, y + 1]);
      break;
    }
    case "delt":
      anchor = i === 2 ? [129, 111] : [13, 111];
      d.arms(
        b ? [99, i === 1 ? 32 : 42] : [87, 57],
        b ? [119, i === 1 ? 27 : 44] : [i === 2 ? 85 : 63, 76],
        [53, 57],
        [55, 74],
      );
      if (i === 1) d.arrow(93, 56, 21, -12);
      break;
    case "straight":
      d.torso([94, 34], [82, 45], [60, 70]);
      d.arms(b ? [82, 66] : [99, 32], b ? [80, 84] : [116, 19]);
      if (i === 1) {
        d.arms(d.body[5], d.body[6], b ? [69, 63] : [94, 28], b ? [61, 82] : [106, 13]);
        d.cable(anchor, d.body[10]);
      }
      if (i === 2) d.arms(d.body[5], d.body[6], [59, 39], [44, 56]);
      break;
    case "cableAbs":
      if (!i) {
        half();
        d.legs([74, 111], [47, 111]);
        d.torso(b ? [109, 87] : [92, 39], b ? [94, 79] : [82, 52], [68, 83]);
      } else d.torso(b ? [111, 68] : [84, 25], b ? [97, 62] : [78, 40], [67, 70]);
      d.arms([d.body[1][0] + 11, d.body[1][1] + 15], [d.body[0][0] + 7, d.body[0][1] + 8]);
      break;
    case "hip": {
      anchor = [i === 0 || i === 2 ? 130 : 13, 108];
      const k: Point[] = [
        [48, 80],
        [92, 85],
        [61, 91],
        [96, 67],
      ];
      const foot: Point[] = [
        [25, 88],
        [113, 101],
        [42, 112],
        [102, 92],
      ];
      d.legs(b ? k[i] : [84, 91], b ? foot[i] : [i === 2 ? 99 : 85, 113], [68, 92], [68, 113]);
      d.arrow(87, 66, [-22, 25, -25, 19][i], [11, 12, 0, -15][i]);
      d.tower(anchor[0]);
      d.cable(anchor, d.body[4]);
      d.grip(d.body[4]);
      return true;
    }
    case "pullThrough":
      d.base("hinge");
      d.arms(b ? [71, 65] : [80, 58], b ? [56, 82] : [76, 77]);
      if (i) d.stance(19, 31);
      anchor = [13, 110];
      break;
    case "squatCable":
      d.base(i === 2 ? "lunge" : "goblet");
      if (i === 1) d.stance(b ? 28 : 20, 31);
      if (i === 2 && !b) d.legs([93, 92], [101, 113], [54, 92], [36, 113]);
      anchor = [132, 105];
      break;
    case "rotate": {
      const open = i ? !b : b;
      anchor = [i ? 130 : 13, 61];
      d.arms([92, 58], open ? [114, 56] : [71, 57], [55, 57], [52, 76]);
      d.arrow(90, 81, i ? -21 : 21, -5);
      break;
    }
    case "overheadTri":
      anchor = [13, 93];
      d.torso([78, 33], [73, 48], [63, 78]);
      split();
      d.arms(
        [85, 27],
        b ? [90, 9] : [64, 22],
        i ? [56, 61] : [59, 30],
        i ? [66, 79] : b ? [57, 10] : [42, 21],
      );
      if (!i) d.cable(anchor, d.body[10]);
      break;
    case "chops":
      anchor = [12, [9, 111, 47][i]];
      d.arms(
        b ? [94, 48] : [62, 45],
        b ? [110, [70, 19, 46][i]] : [43, [22, 69, 46][i]],
        [b ? 81 : 53, 49],
        b ? [104, [68, 21, 49][i]] : [40, [26, 66, 49][i]],
      );
      d.arrow(54, 85, 31, [16, -16, 0][i]);
      break;
    default:
      return false;
  }
  d.tower(anchor[0]);
  d.cable(anchor);
  d.grip(d.body[6], (f === "bicep" && i === 1) || f === "push");
  return true;
}
