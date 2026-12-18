import { render, screen } from "@testing-library/react-native";
import Svg, { Filter, LinearGradient, Path } from "react-native-svg";
import { Illustrations } from "@/illustrations";

test("logo instances scale proportionally and reference their own gradients and shadows", () => {
  render(
    <>
      <Illustrations.AristoFit width={40} />
      <Illustrations.AristoFit width={96} />
    </>,
  );

  const ids = new Set<string>();
  for (const logo of screen.UNSAFE_getAllByType(Svg)) {
    expect(logo.props.height / logo.props.width).toBeCloseTo(235.9 / 420.4);
    const gradients = new Set<string>();
    const shadows = new Set<string>();
    for (const { props } of logo.findAllByType(LinearGradient)) {
      gradients.add(`url(#${props.id})`);
    }
    for (const { props } of logo.findAllByType(Filter)) {
      shadows.add(`url(#${props.id})`);
    }
    for (const id of [...gradients, ...shadows]) {
      ids.add(id);
    }
    for (const { props } of logo.findAllByType(Path)) {
      expect(gradients).toContain(props.fill);
      if (props.filter) expect(shadows).toContain(props.filter);
    }
  }
  expect(ids.size).toBe(12);
});
