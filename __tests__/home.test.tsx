import { render } from "@testing-library/react-native";
import { Redirect } from "expo-router";

import Home from "../app/index";

jest.mock("expo-router", () => ({ Redirect: jest.fn(() => null) }));

test("opens Dashboard from the root URL", () => {
  render(<Home />);
  expect(jest.mocked(Redirect).mock.calls[0]?.[0]).toEqual({
    href: { pathname: "/dashboard", params: {} },
  });
});
