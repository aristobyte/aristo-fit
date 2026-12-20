import type { Diagram } from "./Diagram";
import type { Point } from "./base";
export function cardio(d: Diagram) {
  const { family: f, i, end: b } = d;
  switch (f) {
    case "run":
    case "walk":
    case "treadmill": {
      const running = f === "run",
        belt = f === "treadmill" || (running && i === 0);
      d.base("treadmill");
      const incline = f === "treadmill" && i === 1;
      if (running) {
        d.torso([83, 19], [77, 34], [66, 65]);
        const front: Point = [91, 74],
          rear: Point = [48, 88];
        d.legs(b ? front : rear, b ? [94, 101] : [24, 76], b ? rear : front, b ? [24, 76] : [94, 101]);
        d.arms(
          b ? [95, 49] : [56, 42],
          b ? [110, 32] : [46, 63],
          b ? [56, 42] : [95, 49],
          b ? [46, 63] : [110, 32],
        );
        if (!b) {
          d.torso([80, 23], [74, 38], [66, 69]);
          d.legs([68, 91], [55, 113], [77, 89], [55, 97]);
          d.arms([62, 57], [81, 65], [90, 53], [107, 45]);
        }
        if (i === 3) d.line("M8 106H131M15 111H65", 3);
        if (i === 1) d.line("M8 108l26 -15 12 9 16 -15 58 21", 3);
      } else if (f === "walk") {
        d.legs(
          b ? [90, 88] : [58, 91],
          b ? [105, 108] : [40, 107],
          b ? [58, 91] : [90, 88],
          b ? [40, 107] : [105, 108],
        );
        d.arms(
          b ? [88, 53] : [54, 53],
          b ? [106, 48] : [42, 70],
          b ? [54, 53] : [88, 53],
          b ? [42, 70] : [106, 48],
        );
        if (!b) {
          d.legs([77, 91], [75, 113], [84, 92], [68, 108]);
          d.arms([80, 59], [94, 72], [65, 58], [67, 77]);
        }
        if (i === 1) d.line("M7 111Q33 89 139 113M7 119Q33 97 139 121", 3);
      }
      if (i === 2) d.speed();
      if (belt) {
        d.line(`M12 119L127 ${incline ? 97 : 119}V42H105`, 7);
        d.pad("M103 35l23 8");
        if (incline) {
          d.legs(b ? [95, 81] : [85, 84], b ? [108, 95] : [84, 100], [56, 89], [40, 106]);
          d.arrow(32, 66, 21, -12);
        }
      }
      break;
    }
    case "bike":
    case "airbike": {
      d.base("bike");
      const rec = f === "airbike" && i === 1,
        spin = f === "airbike" && i === 2;
      d.line("M16 116H128M44 116V78L108 113V57");
      d.pad("M33 78H55");
      if (rec) {
        d.torso([25, 33], [31, 48], [41, 76]);
        d.arms([49, 64], [56, 81]);
        d.pad("M13 44L28 79");
        d.legs(
          b ? [69, 66] : [57, 51],
          b ? [98, 78] : [84, 65],
          b ? [57, 51] : [69, 66],
          b ? [84, 65] : [98, 78],
        );
        d.plate([95, 85], 20);
      } else {
        if (spin) {
          d.torso([92, 43], [78, 51], [46, 72]);
          d.arms([91, 70], [109, 61]);
          d.pad("M97 57H119");
        }
        if (f === "airbike" && i === 0) {
          d.dot([107, 86], 26, undefined, d.back);
          for (let t = 0; t < Math.PI; t += Math.PI / 6) {
            const x = 23 * Math.cos(t),
              y = 23 * Math.sin(t);
            d.line(`M${107 - x} ${86 - y}l${2 * x} ${2 * y}`, 2);
          }
          d.arms([88, 58], b ? [107, 50] : [94, 40], [82, 61], b ? [94, 40] : [107, 50]);
          d.line("M94 40L107 86V50");
        }
        d.plate([64, 98], 12);
        if ((f === "bike" && i === 1) || i === 3) d.speed();
        if (i === 3) {
          d.torso([57, 25], [53, 40], [46, 72]);
          d.arms([70, 56], [88, 60]);
          d.pad("M88 60h22");
        }
      }
      if (!b) {
        if (rec) d.legs([57, 62], [73, 84], [71, 70], [108, 91]);
        else d.legs([67, 81], [80, 100], [52, 94], [48, 98]);
      }
      d.line(`M${d.body[4]}L${d.body[8]}`, 4, undefined, d.front);
      break;
    }
    case "erg":
      d.line("M13 111H125V69");
      d.pad(`M${d.body[2]}m-11 8h24`);
      d.cable([129, 78]);
      d.plate([125, 94], 15);
      d.grip(d.body[6]);
      break;
    case "elliptical":
    case "stairs": {
      const stairs = f === "stairs";
      d.base("march");
      const hi: Point = stairs ? [94, 85] : [102, i === 2 ? 89 : 101],
        lo: Point = [43, 111];
      d.legs(b ? [96, 65] : [58, 89], b ? hi : lo, b ? [58, 89] : [96, 65], b ? lo : hi);
      d.line("M17 119H131V38H113");
      if (!b) {
        d.torso([83, 32], [77, 47], [66, 78]);
        d.legs([58, 94], lo, [88, 77], stairs ? [72, 98] : [95, 105]);
      }
      if (stairs) {
        d.arms([93, 55], [114, 48]);
        if (i !== 2) d.line("M18 115H56V101H79V89H113V75H132", 7);
      } else {
        d.arms([94, 49], b ? [111, 37] : [94, 29], [81, 56], b ? [94, 29] : [111, 37]);
        d.line("M94 19L105 64L43 111M111 23L105 64L102 98");
        d.plate([32, 94], 16);
        if (i === 2) d.line("M16 97Q73 129 125 71");
      }
      d.pad(`M${hi}m-11 6h22M${lo}m-11 5h22`);
      if (i === 1) d.speed();
      break;
    }
    case "ski":
      d.tower(131);
      d.line("M131 8H82");
      if (b) {
        d.torso([104, 58], [91, 60], [58, 74]);
        d.legs([75, 91], [66, 113]);
        d.arms([74, 78], [54, 91]);
      } else {
        d.torso([78, 33], [75, 48], [70, 77]);
        d.arms([91, 31], [99, 12]);
      }
      d.cable([102, 8]);
      d.grip();
      if (i) {
        d.arms(d.body[5], d.body[6], b ? [107, 44] : [58, 65], b ? [111, 23] : [45, 81]);
        d.cable([83, 8], d.body[10]);
        d.grip(d.body[10]);
      }
      break;
    default:
      return false;
  }
  return true;
}
