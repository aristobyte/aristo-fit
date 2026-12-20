import { Circle, Path, Rect } from "react-native-svg";
import type { ReactNode } from "react";
import { Constants } from "@/constants";
import { poses, type Pose, type Point } from "./base";
const { SKY, MINT, INK, AMBER, ROSE, VIOLET, WHITE } = Constants.Colors;
export class Diagram {
  back: ReactNode[] = [];
  front: ReactNode[] = [];
  body: Pose;
  facing = false;
  constructor(
    public family: string,
    public i: number,
    public end: boolean,
  ) {
    this.body = [...(poses[family as keyof typeof poses]?.[end ? 1 : 0] ?? poses.squat[0])];
  }
  base(key: keyof typeof poses) {
    this.body = [...poses[key][this.end ? 1 : 0]];
  }
  torso(h: Point, s: Point, p: Point) {
    this.body[0] = h;
    this.body[1] = s;
    this.body[2] = p;
  }
  arms(e: Point, h: Point, otherE?: Point, otherH?: Point) {
    this.body[5] = e;
    this.body[6] = h;
    this.body[9] = otherE;
    this.body[10] = otherH;
  }
  legs(k: Point, f: Point, otherK?: Point, otherF?: Point) {
    this.body[3] = k;
    this.body[4] = f;
    this.body[7] = otherK;
    this.body[8] = otherF;
  }
  mirror(p: Point): Point {
    return [144 - p[0], p[1]];
  }
  symmetric(e: Point, h: Point) {
    this.facing = true;
    this.arms(e, h, this.mirror(e), this.mirror(h));
  }
  stance(k: number, f: number, y = 113) {
    this.legs(
      [72 + k, (this.body[2][1] + y) / 2],
      [72 + f, y],
      [72 - k, (this.body[2][1] + y) / 2],
      [72 - f, y],
    );
  }
  line(d: string, width = 5, color: string = SKY, layer = this.back) {
    layer.push(
      <Path
        key={layer.length}
        d={d}
        stroke={color}
        fill="none"
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
      />,
    );
  }
  pad(d: string, w = 10) {
    this.line(d, w, INK);
    this.line(d, w - 4, VIOLET);
  }
  dot([x, y]: Point, r = 6, color: string = AMBER, layer = this.front) {
    layer.push(<Circle key={layer.length} cx={x} cy={y} r={r} fill={color} />);
  }
  plate(p: Point, r = 11) {
    this.dot(p, r, INK);
    this.dot(p, r - 2, AMBER);
    this.dot(p, 3, INK);
  }
  seat(x: number, y: number, w = 32) {
    this.line(`M${x} ${y}V116m-21 0h42`);
    this.pad(`M${x - w / 2} ${y}h${w}`);
  }
  tower(x = 128, y = 10) {
    this.line(`M${x - 10} 116h20M${x} 115V${y}`);
    for (let j = 0; j < 5; j++) this.line(`M${x - 7} ${106 - j * 7}h14`, 6, j === 3 ? MINT : VIOLET);
  }
  cable(p: Point, to = this.body[6]) {
    this.line(`M${p}L${to}`, 2, MINT);
    this.dot(p, 5, INK, this.back);
    this.dot(p, 2, SKY, this.back);
  }
  grip(p = this.body[6], vertical = false) {
    this.line(`M${p}` + (vertical ? "m0 -6v12" : "m-6 0h12"), 5, AMBER, this.front);
  }
  smith() {
    this.line("M8 116H136M17 115V5H127V115");
    for (let y = 21; y < 105; y += 14) this.line(`M17 ${y}h5M127 ${y}h-5`, 3, MINT);
  }
  bar(y: number, half = 49, x = 72, ez = false) {
    this.line(
      ez ? `M${x - half} ${y}H40l13 -6 19 6 19 -6 13 6H${x + half}` : `M${x - half} ${y}h${half * 2}`,
      5,
      SKY,
      this.front,
    );
    for (const dx of [-half + 5, half - 5])
      this.front.push(
        <Rect
          key={this.front.length}
          x={x + dx - 5}
          y={y - 10}
          width={10}
          height={20}
          rx={3}
          fill={AMBER}
          stroke={INK}
          strokeWidth={2}
        />,
      );
  }
  db(p: Point, vertical = false) {
    const [x, y] = p;
    this.grip(p, vertical);
    for (const d of [-7, 7])
      this.line(vertical ? `M${x - 5} ${y + d}h10` : `M${x + d} ${y - 5}v10`, 6, INK, this.front);
  }
  weights(vertical = false) {
    this.db(this.body[6], vertical);
    if (this.body[10]) this.db(this.body[10], vertical);
  }
  hold(x = 21, y = 22) {
    this.dot([x, y], 12, VIOLET);
    this.line(`M${x - 3} ${y - 5}v10m6 0v-10`, 3, WHITE, this.front);
  }
  tempo(x = 21, y = 22) {
    this.dot([x, y], 12, MINT);
    this.line(`M${x} ${y - 7}v7l5 3`, 3, INK, this.front);
  }
  speed(x = 12, y = 36) {
    this.line(`M${x} ${y}h22m-18 8h14m-9 8h9`, 4, ROSE, this.front);
  }
  arrow(x: number, y: number, dx: number, dy: number) {
    const a = Math.atan2(dy, dx);
    this.line(
      `M${x} ${y}l${dx} ${dy}m${-8 * Math.cos(a + 0.6)} ${-8 * Math.sin(a + 0.6)}L${x + dx} ${y + dy}l${-8 * Math.cos(a - 0.6)} ${-8 * Math.sin(a - 0.6)}`,
      4.5,
      MINT,
      this.front,
    );
  }
}
