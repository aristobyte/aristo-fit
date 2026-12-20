import type { Diagram } from "./Diagram";
import type { Point } from "./base";
export function legs(d: Diagram) {
  const { family: f, i, end: b } = d;
  switch (f) {
    case "legPress":
    case "calfSled":
    case "sled":
    case "pendulum": {
      d.base("legPress");
      const calf = f === "calfSled",
        flat = f === "legPress" || (calf && i === 1) || (f === "sled" && i === 4);
      const vertical = f === "pendulum" && !i;
      const extended = b || calf;
      d.seat(48, 96, 44);
      if (vertical) {
        d.torso([21, 86], [37, 86], [70, 86]);
        d.arms([49, 99], [68, 99]);
        d.legs(b ? [73, 56] : [98, 70], [74, b ? 27 : 52]);
        d.line("M42 115V6H110V115");
        d.pad(`M42 ${b ? 20 : 45}h68`);
      } else {
        d.pad("M19 48L42 95");
        const x = flat ? (extended ? 106 : 86) : extended ? 95 : 76,
          y = flat ? 78 : i === 3 ? (extended ? 35 : 53) : extended ? 43 : 62;
        const foot: Point = [x, y - (calf && b ? 5 : 0)];
        d.legs(flat ? (extended ? [78, 77] : [61, 59]) : extended ? [73, 61] : [47, 53], foot);
        if ((f === "sled" && i === 1) || (calf && i === 2)) d.legs(d.body[3], foot, [67, 72], [78, 101]);
        if ((f === "sled" && i === 2) || (f === "pendulum" && i === 2))
          d.legs(d.body[3], foot, [d.body[3][0] + 14, d.body[3][1] + 9], [x + 13, y + 13]);
        if (flat) {
          d.line("M66 110H139");
          d.line(`M${x + 7} 60V110`);
          d.pad(`M${x + 7} 57v40`);
        } else {
          d.line(f === "pendulum" && i === 1 ? `M26 114L${x + 8} ${y - 5}` : "M51 111L137 25");
          d.pad(`M${x - 10} ${y - 22}l39 39`);
        }
        if (f !== "legPress") d.plate([x + 17, y - 9]);
        else {
          d.tower(132);
          if (i) d.tempo(76, 20);
        }
        if (f === "pendulum" && i === 2) {
          d.line("M75 115L142 49");
          d.pad(`M${x + 6} ${y + 24}l12 -12`);
          d.plate([x + 30, y + 14]);
        }
        if (calf) {
          d.arrow(60, 47, 14, -14);
          if (b) d.line(`M${foot}l11 9`, 8, undefined, d.front);
        }
      }
      break;
    }
    case "hack":
    case "belt": {
      const belt = f === "belt",
        x = b ? 55 : 76,
        y = b ? 60 : 40;
      d.torso([x, y - 16], [x, y], [x + (belt ? 0 : 10), y + 30]);
      d.legs(b ? [91, 86] : [88, 90], [98, 112]);
      d.arms([x + 20, y + 10], [x + 15, y - 7]);
      if (belt) {
        d.stance(b ? 28 : 20, 29);
        d.torso([72, y - 16], [72, y], [72, y + 30]);
        d.symmetric([92, y + 9], [78, y + 2]);
        d.pad(`M60 ${y + 30}h24`);
        d.line("M23 118H121");
        if (i === 2) {
          d.tower(12);
          d.cable([72, 115], [72, y + 30]);
          d.line("M12 115H72", 2);
        } else {
          d.line(`M21 114L72 ${y + 34}L121 ${i === 1 ? 101 : 114}`);
          d.plate([120, i === 1 ? 99 : 111]);
          if (!i) d.plate([23, 111]);
        }
      } else {
        d.line(
          [
            "M10 104L111 3",
            "M25 108V15H115",
            "M12 113L40 17",
            "M9 99L105 3M22 112L118 16",
            "M10 104L111 3",
          ][i],
        );
        d.pad(`M${x - 14} ${y - 7}l14 42M${x - 14} ${y - 7}h31`);
        d.line(`M${x - 12} ${y}L${i === 1 ? 115 : 24} ${i === 1 ? 15 : i === 2 ? 113 : 90}`);
        d.plate([x - 21, y + 6]);
        d.pad("M66 118H125");
        if (i === 4) {
          d.legs(d.body[3], d.body[4], [50, 90], [57, 112]);
          d.pad("M41 118H72");
        }
      }
      break;
    }
    case "hipAbduction":
    case "adduction": {
      const open = b === (f === "hipAbduction"),
        w = open ? 35 : 12;
      d.torso([72, 28], [72, 43], [72, 74]);
      d.symmetric([94, 59], [96, 77]);
      d.legs([72 + w, 86], [72 + w, 111], [72 - w, 86], [72 - w, 111]);
      d.seat(72, 85, 40);
      for (const s of [-1, 1]) {
        const x = 72 + s * (w + (f === "adduction" ? -7 : 7));
        d.line(`M${72 + (i && f === "adduction" ? s * 17 : 0)} 113L${x} 86`);
        d.pad(`M${x} 78v15`);
        if (i && f === "hipAbduction") d.plate([72 + s * 52, 104]);
        d.arrow(72 + s * 34, 49, (f === "adduction" ? -16 : 16) * s, 0);
      }
      if (!i) d.tower(12);
      break;
    }
    case "glute": {
      const y = i === 3 ? 101 : 77,
        h = b ? y - 8 : y + 14;
      d.torso([15, y], [32, y], [66, h]);
      d.arms([43, y + 13], [61, h + 7]);
      d.legs([95, h - 13], [111, 111]);
      if (i !== 3) d.seat(28, y + 11);
      if (i === 2) {
        d.smith();
        d.bar(h, 55);
      } else {
        d.line(`M${i === 1 ? 129 : 12} 115L66 ${h}`);
        d.pad(`M54 ${h - 7}h25`);
        d.plate([66, h], i === 1 ? 13 : 10);
        if (i === 1) d.pad("M96 117l28 -10");
      }
      break;
    }
    case "donkey":
    case "hamstring": {
      if (f === "hamstring" && i === 3) {
        kneeMachine(d, true, true);
        break;
      }
      const kick = f === "donkey",
        prone = !kick && !i,
        kneel = i === 2;
      const x = prone ? 74 : kneel ? 65 : 64,
        y = prone ? 76 : kneel ? 65 : 69;
      if (prone) {
        d.torso([126, 72], [110, 74], [74, 76]);
        d.seat(90, 86, 74);
        d.arms([123, 91], [128, 108]);
      } else {
        d.torso(
          kneel ? [111, 39] : i === 1 ? [80, 25] : [101, 40],
          kneel ? [97, 47] : i === 1 ? [75, 40] : [90, 49],
          [x, y],
        );
        d.arms([102, 60], [123, 59]);
        d.line("M130 115V56H114");
        if (kneel) d.seat(56, 102, 45);
      }
      const k: Point = kick && b ? [x - 26, y - 6] : prone ? [46, 78] : [x - 5, y + 24];
      const foot: Point = kick
        ? b
          ? i === 1
            ? [17, 88]
            : [13, 52]
          : [43, 112]
        : prone
          ? b
            ? [40, 49]
            : [18, 79]
          : b
            ? [31, 84]
            : [52, 113];
      d.legs(k, foot, prone ? undefined : [71, 92], prone ? undefined : kneel ? [43, 94] : [76, 113]);
      d.line(`M16 115L${foot}`);
      if (kick) d.pad(`M${foot[0] - 5} ${foot[1] - 12}v18`);
      else d.plate(foot, 7);
      d.tower(prone ? 9 : 132, 31);
      break;
    }
    case "extension":
    case "quad":
    case "legCurl":
      kneeMachine(d, f === "legCurl", f === "quad" && i !== 2);
      break;
    case "calfMachine":
    case "shin": {
      const shin = f === "shin",
        seated = shin || i === 1 || i === 4;
      if (seated) {
        d.base("extension");
        d.seat(50, 93);
        const lift = b && !shin ? 9 : 0;
        d.legs([76, 83 - lift], [76, 112 - lift]);
        d.pad(`M65 ${74 - lift}h21`);
        if (i === 4 || (shin && i)) d.legs(d.body[3], d.body[4], [63, 88], [52, 112]);
        d.line(`M17 116L71 ${73 - lift}H111`);
        d.plate([110, 73 - lift]);
        if (shin) {
          d.line(`M77 112l18 ${b ? -15 : 0}`, 7);
          d.plate([94, b ? 95 : 108], 7);
          d.arrow(122, 107, 0, -18);
        }
      } else {
        d.base("calf");
        if (i === 2) {
          d.torso([107, b ? 46 : 52], [94, b ? 53 : 59], [62, b ? 64 : 70]);
          d.arms([98, 75], [114, 87]);
          d.pad("M91 91H123");
          d.pad(`M49 ${b ? 54 : 60}h23`);
        } else {
          d.arms([95, 49], [89, d.body[1][1] - 7]);
          if (i === 3) {
            d.smith();
            d.bar(d.body[1][1], 55);
          } else d.pad(`M47 ${d.body[1][1] - 6}h48`);
        }
        if (i !== 3) {
          d.tower(22);
          d.line(`M22 ${d.body[1][1] - 5}H55`);
        }
      }
      if (!shin) {
        if (seated) d.arrow(105, 107, 0, -18);
        d.pad("M82 118H105");
        d.line(`M${d.body[4]}L86 114`, 6);
      }
      break;
    }
    case "multiHip":
      d.tower(20);
      d.base("calf");
      d.legs(
        !b
          ? [82, 91]
          : ([
              [99, 65],
              [48, 80],
              [98, 82],
              [58, 88],
            ][i] as Point),
        !b
          ? [89, 112]
          : ([
              [101, 89],
              [30, 99],
              [122, 98],
              [49, 111],
            ][i] as Point),
        [65, 91],
        [65, 113],
      );
      d.line(`M20 68H72L${d.body[3]}`);
      d.plate(d.body[3], 8);
      d.arrow(88, 58, [22, -23, 27, -16][i], [-17, 12, 8, -9][i]);
      break;
    default:
      return false;
  }
  return true;
}
function kneeMachine(d: Diagram, curl: boolean, single: boolean) {
  d.base(curl ? "legCurl" : "extension");
  d.seat(52, 94, 46);
  d.pad("M31 42L34 89");
  const p = d.body;
  if (single) d.legs(p[3], p[4], [55, 87], d.i === 1 && !d.end ? [85, 87] : [43, 112]);
  d.line(`M73 83L${p[4]}`, 14);
  d.plate(p[4], 7);
  if (d.i === 2) {
    d.line("M73 83L114 94");
    d.plate([116, 95]);
  } else d.tower(128);
  if (d.i === 1) d.arrow(92, 56, 20, 12);
  d.arrow(91, 106, curl ? -15 : 15, curl ? 12 : -15);
}
