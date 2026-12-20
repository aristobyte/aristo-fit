import type { Diagram } from "./Diagram";
import type { Point } from "./base";
export function upper(d: Diagram) {
  const { family: f, i, end: b } = d;
  const seated = () => {
    d.torso([72, 35], [72, 50], [72, 81]);
    d.stance(18, 23);
    d.seat(72, 91, 43);
    d.pad("M72 41V84", 30);
  };
  const side = () => {
    d.base("chestMachine");
    d.seat(48, 93);
    d.pad("M30 43V91");
  };
  function lever(p: Point, h: Point, plate = false) {
    d.line(`M${p}L${h}`, 6);
    if (plate) d.plate(p);
    else d.dot(p, 5);
    d.grip(h);
  }
  switch (f) {
    case "shoulderMachine": {
      seated();
      const width = [30, 21, 34, 32, 28][i],
        y = b ? 12 : 42;
      d.symmetric([72 + width, b ? 32 : 59], [72 + width - (b ? 6 : 0), y]);
      if (i === 4) {
        d.smith();
        d.bar(y, 55);
      } else {
        if (i !== 3) d.tower(12);
        if (i === 2) d.arms(d.body[5], d.body[6], [39, b ? 59 : 31], [40, b ? 40 : 12]);
        for (const hand of [d.body[6], d.body[10]!]) {
          lever([hand[0] < 72 ? 20 : 124, 66], hand, i === 3);
          if (i === 1) d.grip(hand, true);
        }
      }
      break;
    }
    case "chestMachine":
    case "incline": {
      side();
      const j = f === "chestMachine" ? 6 : i;
      const [x, y] = [
        [80, 29],
        [84, 74],
        [92, 47],
        [88, 51],
        [89, 54],
        [86, 48],
        [88, 57],
      ][j];
      if (j === 0) d.torso([32, 39], [37, 53], [51, 83]);
      if (j === 1) d.torso([53, 38], [49, 53], [46, 83]);
      d.arms(b ? [65, (y + 52) / 2] : [28, 63], b ? [x, y] : [51, 56]);
      d.tower(125);
      d.line("M125 16H62");
      const pivot: Point = [j === 1 ? 101 : 62, j === 1 ? 104 : 16];
      if (j === 2 || j === 3 || j === 5) {
        const other: Point =
          j === 5 ? [29, 86] : j === 3 ? (b ? [61, 64] : [85, 45]) : b ? [89, 54] : [62, 39];
        d.arms(d.body[5], d.body[6], j === 5 ? [22, 68] : [61, 50], other);
        if (j !== 5) lever([94, 16], other);
      }
      lever(pivot, d.body[6]);
      if (j === 4) {
        d.line(`M${d.body[6]}m0 -12v24`, 7, undefined, d.front);
        d.grip(d.body[6], true);
      }
      if (j === 0 || j === 1) d.arrow(66, 72, 18, j === 0 ? -14 : 15);
      break;
    }
    case "pec":
    case "reverse":
    case "latRaise": {
      const raise = f === "latRaise",
        open = f === "reverse" ? b : !b;
      if (raise && i === 2) {
        d.base("raise");
        d.line("M41 117H105");
      } else seated();
      const y = d.body[1][1];
      const e: Point = raise ? [b ? 100 : 87, b ? y : y + 19] : [open ? 102 : 86, y + 4];
      const h: Point = raise
        ? [b ? 118 : 87, b ? y + 8 : y + 38]
        : [open ? (i === 1 ? 106 : 124) : 78, y - (i === 1 ? 16 : 2)];
      d.symmetric(e, h);
      if ((f === "reverse" && i === 2) || (raise && i === 1)) d.arms(e, h, [53, 68], [52, 84]);
      if (f === "pec" && i === 2) d.arms(e, h, b ? [42, 54] : [58, 54], b ? [20, 48] : [66, 48]);
      d.tower(9);
      for (const point of raise ? [d.body[5], d.body[9]!] : [h, d.body[10]!]) {
        if (point[1] === 84) continue;
        const x = point[0] < 72 ? 33 : 111;
        d.line(`M72 ${raise ? 103 : 8}H${x}L${point}`);
        if (raise) d.pad(`M${point}l0 10`);
        else d.grip(point, i === 1);
      }
      if (!raise) d.arrow(95, 99, f === "pec" ? -21 : 21, 0);
      break;
    }
    case "machineRow": {
      side();
      const y = [54, 73, 28, 44, 61, 57, 79][i];
      if (i === 6) {
        d.torso([84, 36], [72, 47], [44, 70]);
        d.legs([62, 89], [52, 114]);
        d.pad("M43 83L81 53");
        d.line("M14 117H126");
      } else if (i !== 4) d.pad("M59 48V78");
      const hand: Point = b ? [i === 6 ? 71 : 53, Math.round((y + 66) / 2)] : [i === 6 ? 91 : 86, y];
      d.arms(b ? [i === 6 ? 49 : 23, i === 6 ? 47 : 63] : [i === 6 ? 83 : 65, (y + 53) / 2], hand);
      if (i === 1 || i === 5)
        d.arms(d.body[5], hand, [61, 67], i === 5 ? [58, 81] : b ? [81, 75] : [52, 77]);
      if (i !== 6) d.tower(130);
      lever([i === 6 ? 120 : 109, i === 2 ? 10 : i === 5 ? 49 : 108], hand, [2, 6].includes(i));
      if (i === 4) d.grip(hand, true);
      if (i === 3) d.line(`M${hand}m-13 -6l26 12`, 5, undefined, d.front);
      break;
    }
    case "highPull":
    case "pulldown":
    case "vertical": {
      seated();
      const wide = f === "vertical",
        machine = f === "highPull",
        single = i === 3;
      const w = (wide ? [49, 22, 10, 27] : machine ? [36, 30, 19, 32] : [38, 23])[i];
      const y = b ? 52 : 12;
      d.symmetric([b ? 100 : 90, b ? 68 : 32], [72 + w, y]);
      if (single || (machine && i === 1))
        d.arms(d.body[5], d.body[6], [54, 67], single ? [51, 85] : b ? [42, 11] : [42, 52]);
      d.tower(134, 1);
      d.line("M134 1H72");
      d.pad("M47 78H97");
      if (machine) {
        for (const h of [d.body[6], d.body[10]!])
          if (h[1] < 80) lever([h[0] < 72 ? 20 : 122, 28], h, i === 0);
      } else {
        d.cable([72, 1], single ? d.body[6] : [72, y]);
        if (!single)
          d.line(
            `M${72 - w} ${y}L72 ${y - (wide && i === 2 ? 9 : 0)}L${72 + w} ${y}`,
            5,
            undefined,
            d.front,
          );
        d.grip(d.body[6], !wide && i === 1);
        if (!single) d.grip(d.body[10], !wide && i === 1);
      }
      if ((wide && i === 1) || (machine && i === 2)) d.arrow(22, 39, 0, 20);
      break;
    }
    case "assisted":
    case "assistedDip": {
      const dip = f === "assistedDip",
        y = dip ? (b ? 33 : 51) : b ? 31 : 50,
        w = dip ? (i ? 17 : 29) : [39, 20, 27][i];
      d.torso([72, y - 15], [72, y], [72, y + 29]);
      d.legs([83, y + 49], [98, y + 61], [61, y + 49], [46, y + 61]);
      d.symmetric([b ? 94 : 104, dip ? y + 18 : y + (b ? 6 : -19)], [72 + w, dip ? 70 : 11]);
      d.tower(11);
      d.line(`M132 116V${dip ? 70 : 11}H${72 + w}M11 ${dip ? 70 : 11}H${72 - w}`);
      d.seat(72, y + 57, 40);
      d.grip(d.body[6], i === 2);
      d.grip(d.body[10], i === 2);
      break;
    }
    case "pullover":
      side();
      d.arms(b ? [61, 70] : [49, 31], b ? [73, 86] : [34, 14]);
      lever([85, 43], d.body[6], !!i);
      d.pad(`M${d.body[5]}h11`);
      if (!i) d.tower();
      break;
    case "curlMachine":
    case "armExtension":
    case "wrist": {
      side();
      const wrist = f === "wrist",
        triceps = f === "armExtension",
        up = triceps ? !b : b;
      d.pad(wrist ? "M54 76h42" : "M49 51L73 77");
      const h: Point = wrist ? [98, b ? (i ? 82 : 55) : 69] : up ? [i === 3 ? 69 : 56, 43] : [86, 76];
      d.arms(wrist ? [61, 68] : [65, 63], h);
      if (i === 1 && !wrist) d.arms(d.body[5], h, [22, 68], [18, 88]);
      lever(wrist ? [85, 69] : [107, triceps ? 14 : 96], h, i === 2);
      if (i !== 2) d.tower();
      if (i === 3) {
        d.line(`M${h}m0 -12v24`, 7, undefined, d.front);
        d.grip(h, true);
      }
      if (wrist || triceps) d.arrow(94, 41, 0, (i && wrist) || triceps ? 18 : -18);
      break;
    }
    case "dip":
    case "shrug": {
      const dip = f === "dip";
      if (dip) seated();
      else {
        d.torso([72, b ? 18 : 24], [72, b ? 33 : 39], [72, 70]);
        d.stance(9, 12);
      }
      const w = dip && i === 2 ? 19 : 29,
        y = dip ? (b ? 88 : 63) : b ? 68 : 75;
      d.symmetric([b ? 72 + w : 104, y - 16], [72 + w, y]);
      if (!dip && i === 2) d.arms(d.body[5], d.body[6], [56, 56], [57, 74]);
      if (i !== 1) d.tower(10);
      lever([125, 109], d.body[6], i === 1);
      if (dip || i !== 2) lever([19, 109], d.body[10]!, i === 1);
      break;
    }
    case "abs":
    case "spinal": {
      side();
      const back = f === "spinal",
        kneel = i === 2;
      const bend = back ? !b : b;
      if (kneel) {
        d.line("M16 115L124 37");
        d.torso([99, 21], [88, 34], [b ? 82 : 61, b ? 64 : 57]);
        d.legs(b ? [88, 61] : [65, 82], b ? [57, 70] : [38, 97]);
        d.arms([107, 47], [124, 36]);
        d.pad(b ? "M65 77l33 -22" : "M30 110l41 -30");
      } else {
        d.torso(
          bend ? [79, 57] : back ? [24, 41] : [42, 37],
          bend ? [66, 60] : back ? [32, 53] : [43, 52],
          [45, 83],
        );
        d.arms(bend ? [84, 77] : [61, 68], bend ? [91, 56] : [59, 45]);
        d.pad(`M${d.body[1]}l${back ? -12 : 14} 8`);
        lever([i ? 106 : 19, 92], d.body[1], !!i);
        if (!i) d.tower();
        if (back) d.arrow(94, 44, -18, -17);
      }
      break;
    }
    case "rotation":
      seated();
      d.tower(12);
      d.torso([b ? 86 : 65, 34], [b ? 82 : 68, 49], [72, 81]);
      d.arms([b ? 105 : 90, 57], [b ? 108 : 87, 37], [b ? 70 : 45, 58], [b ? 76 : 49, 39]);
      for (const hand of [d.body[6], d.body[10]!]) lever([72, i ? 86 : 12], hand);
      d.arrow(37, 100, 23, i ? -12 : 0);
      break;
    default:
      return false;
  }
  return true;
}
