import { Constants } from "@/constants";
import type { Point } from "./base";
import type { Diagram } from "./Diagram";

const { SKY, SILVER, INK, AMBER, MINT } = Constants.Colors;

// Fixed equipment stays anchored to the frame in both views.
function rack(d: Diagram, y = 16) {
  const floor = y <= 23 ? 124 : 116;
  d.line(`M12 ${floor}H26M19 ${floor}V${y}H125V${floor}M118 ${floor}H132`, 5, SILVER);
  d.line(`M19 ${y}H125`, 5, SKY);
}

function hang(d: Diagram, width = 25, y = 16, lift = 0) {
  d.facing = true;
  d.torso([72, 43 - lift], [72, 56 - lift], [72, 81 - lift]);
  d.symmetric([72 + width * 0.8, 34 - lift / 2], [72 + width, y]);
  d.stance(5, 6, 116 - lift);
}

function grip(d: Diagram, reverse = false, neutral = false) {
  for (const hand of [d.body[6], d.body[10]]) {
    if (!hand) continue;
    if (neutral) {
      d.line(`M${hand}l0 -9`, 6, INK, d.back);
      d.grip(hand, true);
    } else {
      d.grip(hand, reverse);
    }
  }
}

function sideHang(d: Diagram, shift = 0) {
  d.facing = false;
  d.torso([68, 42], [67, 55], [65, 81]);
  d.arms([65, 34], [62, 16], [78, 35], [78, 16]);
  d.legs([68 + shift, 98], [69 + shift, 116], [61, 99], [60, 116]);
}

function support(d: Diagram, width = 21, lowered = false, y = 70) {
  d.facing = true;
  const shoulderY = lowered ? y - 15 : y - 32;
  d.torso([72, shoulderY - 14], [72, shoulderY], [72, shoulderY + 27]);
  d.symmetric([72 + width + (lowered ? 9 : 0), lowered ? y + 4 : y - 16], [72 + width, y]);
  d.stance(6, 8, lowered ? 121 : 112);
}

function step(d: Diagram, x = 72, y = 103, width = 42) {
  d.line(`M${x - width / 2} 118V${y}H${x + width / 2}V118`, 5, INK);
  d.line(`M${x - width / 2} ${y}h${width}`, 4, SKY);
}

function frontLever(d: Diagram, variant: number) {
  d.facing = false;
  d.torso([108, 48], [95, 55], [65, 55]);
  d.arms([94, 34], [93, 16], [105, 35], [105, 16]);
  const legs: [Point, Point, Point, Point][] = [
    [
      [76, 80],
      [91, 62],
      [67, 82],
      [82, 66],
    ],
    [
      [54, 75],
      [75, 85],
      [49, 78],
      [70, 89],
    ],
    [
      [38, 55],
      [12, 57],
      [70, 79],
      [85, 67],
    ],
    [
      [38, 43],
      [12, 34],
      [38, 68],
      [12, 80],
    ],
    [
      [38, 55],
      [12, 55],
      [38, 61],
      [12, 61],
    ],
  ];
  d.legs(...legs[variant]);
}

function backLever(d: Diagram, variant: number) {
  d.facing = false;
  d.torso([32, 65], [46, 60], [76, 57]);
  d.arms([47, 39], [56, 16], [34, 39], [44, 16]);
  const legs: [Point, Point, Point, Point][] = [
    [
      [72, 83],
      [56, 72],
      [78, 83],
      [65, 73],
    ],
    [
      [100, 45],
      [128, 33],
      [100, 68],
      [126, 80],
    ],
    [
      [100, 56],
      [128, 55],
      [100, 61],
      [128, 63],
    ],
  ];
  d.legs(...legs[variant]);
}

export function bars(d: Diagram): boolean {
  const { family, i, end } = d;
  switch (family) {
    case "pullBarHang": {
      rack(d);
      hang(d, i === 4 ? 29 : 25, 16, end && i === 1 ? 7 : 0);
      if (i === 2) {
        d.arms([88, 34], [93, 16], end ? [51, 72] : [53, 36], end ? [44, 87] : [53, 16]);
        if (end) d.torso([79, 44], [79, 57], [76, 82]);
      } else if (i === 3) {
        d.arms([94, 43], [95, 27], [50, 43], [49, 27]);
        d.line("M49 16v22M95 16v22", 7, AMBER, d.back);
      }
      if (i === 2 && end) {
        d.grip(d.body[6]);
      } else if (i === 4) {
        d.grip(d.body[6], true);
        d.grip(d.body[10]);
      } else grip(d);
      if (end) d.hold(23, 55);
      else if (i === 1) d.arrow(112, 62, 0, -10);
      else if (i === 2) d.arrow(38, 54, -9, 18);
      else step(d, 72, 116, i === 3 ? 36 : 42);
      return true;
    }
    case "pullBarPull": {
      const width = [25, 23, 42, 13, 19, 30][i];
      rack(d);
      hang(d, width, 16, end ? 32 : 0);
      if (end) {
        d.torso([72, 5], [72, 21], [72, 52]);
        d.symmetric([72 + width + 10, 48], [72 + width, 16]);
        d.stance(6, 10, 94);
      }
      if (i === 5 && end) d.arms([112, 48], [102, 16], [44, 43], [42, 16]);
      if (i === 5) {
        d.grip(d.body[6], true);
        d.grip(d.body[10]);
      } else grip(d, i === 1, i === 4);
      d.arrow(111, end ? 41 : 78, 0, end ? 13 : -18);
      return true;
    }
    case "pullBarHighPull": {
      rack(d, 23);
      hang(d, 32, 23, end ? 33 : 0);
      if (end) {
        d.torso([72, i === 0 ? 8 : 3], [72, i === 0 ? 23 : 17], [72, 49]);
        d.symmetric([113, 45], [104, 23]);
        d.stance(6, 11, 92);
      }
      grip(d);
      if (i === 1) d.speed(30, 66);
      else d.arrow(114, end ? 47 : 74, 0, -25);
      return true;
    }
    case "pullBarAssist": {
      rack(d);
      const top = i === 3 ? !end : end;
      hang(d, 26, 16, top ? 32 : 0);
      if (top) {
        d.torso([72, 6], [72, 22], [72, 51]);
        d.symmetric([107, 47], [98, 16]);
        d.stance(7, 9, 96);
      }
      if (i === 0) {
        d.legs(
          [77, top ? 73 : 96],
          [76, top ? 88 : 113],
          [67, top ? 73 : 96],
          [66, top ? 88 : 113],
        );
        d.line(
          `M72 16L66 ${d.body[4][1]}Q72 ${d.body[4][1] + 5} 76 ${d.body[4][1]}Z`,
          3,
          MINT,
          d.back,
        );
      } else {
        step(d, 72, i === 1 ? 99 : i === 2 ? 112 : 93, i === 3 ? 34 : 43);
        if (!top) d.stance(8, 13, i === 1 ? 99 : 112);
      }
      grip(d);
      if (i === 3) d.tempo(23, 61);
      else d.arrow(113, 78, 0, i === 2 ? -27 : -14);
      return true;
    }
    case "pullBarScapular":
      rack(d);
      hang(d, 31, 16, end ? 8 : 0);
      d.symmetric([97, end ? 30 : 35], [103, 16]);
      grip(d);
      d.arrow(91, 70, 0, end ? 8 : -8);
      return true;
    case "pullBarOffset": {
      rack(d);
      hang(d, i === 0 || i === 2 ? 41 : 20, 16, end ? 30 : 0);
      if (i === 1) {
        sideHang(d);
        d.torso([end ? 83 : 70, end ? 8 : 43], [end ? 74 : 68, end ? 23 : 56], [70, end ? 53 : 82]);
        d.arms(end ? [88, 43] : [76, 33], [77, 16], end ? [54, 41] : [56, 34], [67, 16]);
        d.legs(
          [78, end ? 77 : 99],
          [82, end ? 96 : 116],
          [63, end ? 78 : 99],
          [60, end ? 96 : 116],
        );
      } else if (i === 3) {
        const y = end ? 23 : 56;
        d.torso([83, y - 14], [82, y], [79, y + 28]);
        d.arms([104, end ? 43 : 35], [97, 16], [61, y + 8], [91, end ? 26 : 39]);
        d.stance(6, 8, end ? 95 : 116);
      } else if (i === 2) {
        const x = end ? 93 : 51;
        d.torso([x, 6], [x, 22], [x, 52]);
        d.arms(
          [end ? 121 : 83, end ? 48 : 25],
          [113, 16],
          [end ? 66 : 27, end ? 25 : 48],
          [31, 16],
        );
        d.legs([x + 5, 76], [x + 5, 98], [x - 5, 76], [x - 5, 98]);
        d.arrow(56, 68, end ? -20 : 20, 0);
      } else if (end) {
        d.torso([94, 6], [91, 22], [87, 52]);
        d.arms([118, 49], [113, 16], [55, 20], [31, 16]);
        d.legs([92, 75], [94, 94], [82, 75], [80, 95]);
      }
      grip(d, false, i === 1);
      if (i !== 2) d.arrow(110, 75, i === 0 ? 12 : 0, -16);
      return true;
    }
    case "pullBarCoreRaise": {
      rack(d);
      sideHang(d, i === 1 ? -5 : i === 2 ? 3 : 0);
      if (end) {
        if (i === 0) d.legs([96, 65], [98, 94], [88, 69], [90, 97]);
        if (i === 1) d.legs([90, 79], [118, 78], [88, 84], [116, 84]);
        if (i === 2) {
          d.torso([65, 42], [65, 55], [52, 74]);
          d.legs([77, 45], [91, 17], [72, 44], [86, 17]);
        }
        if (i === 3) {
          d.torso([67, 43], [66, 55], [59, 76]);
          d.legs([80, 43], [103, 69], [73, 42], [96, 67]);
        }
      }
      grip(d);
      d.arrow(118, 102, i === 0 || i === 3 ? -9 : 0, -[17, 26, 45, 37][i]);
      return true;
    }
    case "pullBarCoreSide": {
      rack(d);
      hang(d, 24 + i * 3);
      if (i === 0 && end) d.legs([104, 68], [102, 92], [96, 78], [89, 98]);
      if (i === 1) {
        d.torso([72, 43], [72, 56], [72, 76]);
        d.legs(
          [end ? 105 : 39, 49],
          [end ? 114 : 30, 71],
          [end ? 96 : 48, 50],
          [end ? 106 : 38, 75],
        );
      }
      if (i === 2) {
        d.torso([72, 43], [72, 56], [72, 76]);
        d.legs(
          [end ? 94 : 50, 48],
          [end ? 116 : 28, 29],
          [end ? 90 : 54, 53],
          [end ? 110 : 34, 34],
        );
      }
      grip(d);
      d.arrow(72, i === 0 ? 103 : 96, end ? -22 : 22, i === 0 ? -13 : 0);
      return true;
    }
    case "pullBarCoreAlternating": {
      rack(d);
      sideHang(d);
      if (i === 0) {
        d.legs(
          end ? [69, 97] : [91, 63],
          end ? [70, 115] : [91, 91],
          end ? [88, 65] : [61, 99],
          end ? [88, 92] : [60, 116],
        );
      } else if (i === 1) {
        d.legs(
          end ? [80, 91] : [92, 60],
          end ? [110, 93] : [95, 87],
          end ? [90, 62] : [78, 92],
          end ? [92, 87] : [105, 96],
        );
      } else if (i === 2) {
        d.legs(
          [88, end ? 85 : 65],
          [115, end ? 89 : 49],
          [85, end ? 65 : 85],
          [112, end ? 49 : 89],
        );
      } else {
        d.facing = true;
        d.legs(
          [end ? 61 : 96, 78],
          [end ? 43 : 117, 77],
          [end ? 83 : 49, 82],
          [end ? 101 : 27, 85],
        );
      }
      grip(d);
      d.arrow(118, 111, i === 3 ? (end ? -18 : 18) : 0, i === 3 ? 0 : end ? 12 : -12);
      return true;
    }
    case "pullBarCoreHold": {
      rack(d);
      sideHang(d, i);
      if (end) {
        if (i === 0) d.legs([94, 59], [88, 85], [87, 64], [81, 87]);
        if (i === 1) d.legs([88, 81], [116, 81], [87, 86], [114, 86]);
        if (i === 2) d.legs([87, 62], [109, 39], [83, 67], [105, 44]);
        d.hold(22, 104);
      } else d.arrow(117, 102, 0, -[18, 30, 42][i]);
      grip(d);
      return true;
    }
    case "pullBarRow": {
      const barY = i === 4 ? 41 : 49;
      rack(d, barY);
      d.facing = false;
      d.torso(
        [end ? 112 : 105, end ? barY + 1 : barY + 30],
        [end ? 99 : 92, end ? barY + 9 : barY + 38],
        [65, i === 4 ? 70 : end ? 85 : 104],
      );
      const width = [13, 12, 24, 6, 15][i];
      d.arms(
        end ? [94, barY + 31] : [96, barY + 23],
        [100 + width / 2, barY],
        end ? [81, barY + 26] : [89, barY + 23],
        [100 - width, barY],
      );
      d.legs(
        [44, i === 4 ? 74 : 113],
        [19, i === 4 ? 78 : 115],
        [40, i === 4 ? 78 : 114],
        [15, i === 4 ? 82 : 116],
      );
      if (i === 4) step(d, 19, 82, 28);
      grip(d, i === 1);
      d.arrow(126, 85, 0, end ? 14 : -18);
      return true;
    }
    case "pullBarDip": {
      rack(d, 70);
      const lowered = i === 2 ? end : !end;
      support(d, 24, lowered);
      if (i === 1) {
        step(d, 72, 112);
        d.stance(10, 14, 111);
      }
      grip(d);
      if (i === 2) d.tempo(23, 32);
      else d.arrow(112, 52, 0, lowered ? -15 : 14);
      return true;
    }
    case "pullBarSupport": {
      rack(d, 73);
      support(d, 20 + i * 2, false, 73);
      if (end && i === 1) d.legs([91, 60], [95, 91], [84, 64], [87, 95]);
      if (end && i === 2) d.legs([95, 64], [119, 64], [91, 69], [115, 69]);
      grip(d);
      if (end) d.hold(24, 95);
      else step(d, 72, 113, 35 + i * 6);
      return true;
    }
    case "pullBarMuscle": {
      const y = 43;
      rack(d, y);
      if (end) {
        support(d, 22, false, y);
        d.torso([72, 0], [72, 14], [72, 43]);
        d.stance(6, 8, 91);
      } else {
        d.torso([72, 61], [72, 74], [72, 97]);
        d.facing = true;
        d.symmetric([91, 58], [94, y]);
        d.stance(6, 8, i === 1 ? 112 : 122);
      }
      if (i === 1) step(d, 72, 114, 34);
      grip(d);
      d.arrow(115, 92, 0, -35);
      return true;
    }
    case "pullBarFrontLever": {
      rack(d);
      if (end) {
        frontLever(d, i);
        d.hold(22, 94);
      } else {
        sideHang(d);
        if (i === 0) d.legs([83, 89], [94, 113], [76, 91], [86, 115]);
        if (i === 1) d.legs([90, 87], [95, 105], [84, 91], [88, 109]);
        if (i === 2) d.legs([85, 89], [93, 109], [62, 99], [60, 118]);
        if (i === 3) d.legs([78, 101], [90, 116], [48, 101], [37, 116]);
        d.arrow(36, 90, -15, -[14, 19, 24, 29, 34][i]);
      }
      grip(d);
      return true;
    }
    case "pullBarFrontLeverRaise": {
      rack(d);
      if (end) frontLever(d, i ? 4 : 0);
      else {
        sideHang(d);
        if (!i) d.legs([83, 92], [92, 113], [76, 94], [84, 115]);
      }
      grip(d);
      d.arrow(29, 90, 0, i ? -34 : -19);
      return true;
    }
    case "pullBarFrontLeverRow": {
      rack(d);
      frontLever(d, 0);
      if (end) {
        d.torso([108, 14], [95, 22], [65, 22]);
        d.arms([82, 42], [93, 16], [112, 38], [105, 16]);
        d.legs([76, 49], [91, 31], [67, 51], [82, 34]);
      }
      grip(d);
      d.arrow(123, 51, 0, end ? 13 : -22);
      return true;
    }
    case "pullBarBackLever": {
      rack(d);
      if (end) {
        backLever(d, i);
        d.hold(122, 102);
      } else {
        d.facing = false;
        d.torso([64, 87], [64, 72], [74, 43]);
        d.arms([47, 48], [45, 16], [67, 43], [57, 16]);
        if (i === 0) d.legs([88, 34], [91, 61], [80, 31], [84, 59]);
        if (i === 1) d.legs([89, 27], [104, 5], [54, 28], [41, 5]);
        if (i === 2) d.legs([74, 21], [73, 0], [80, 21], [80, 0]);
        d.arrow(106, 50, 15, 17);
      }
      grip(d);
      return true;
    }
    case "pullBarSkinCat":
      rack(d);
      sideHang(d);
      if (end) {
        d.torso([47, 84], [51, 69], [67, 42]);
        d.arms([43, 41], [63, 16], [61, 40], [76, 16]);
        d.legs([89, 38], [93, 63], [81, 35], [85, 60]);
      }
      grip(d);
      d.arrow(107, 91, -15, -28);
      return true;
    case "pullBarPullover":
      rack(d, 58);
      if (end) {
        support(d, 19, false, 58);
        d.stance(5, 6, 103);
      } else {
        d.torso([68, 77], [69, 64], [83, 42]);
        d.arms([57, 72], [58, 58], [87, 67], [83, 58]);
        d.legs([103, 26], [116, 9], [94, 25], [107, 11]);
        d.facing = false;
      }
      grip(d);
      d.arrow(123, 38, -18, 13);
      return true;
    case "pullBarInclinePush": {
      rack(d, 63);
      const w = [18, 8, 29][i];
      d.facing = false;
      d.torso([end ? 110 : 116, end ? 58 : 40], [end ? 99 : 105, end ? 66 : 49], [65, 86]);
      d.arms(
        [end ? 83 : 105, end ? 78 : 57],
        [105 + w / 3, 63],
        [end ? 78 : 98, end ? 73 : 57],
        [105 - w / 2, 63],
      );
      d.legs([42, 102], [19, 116], [39, 107], [14, 116]);
      grip(d);
      d.arrow(121, 92, 0, end ? -15 : 15);
      return true;
    }
    default:
      return false;
  }
}
