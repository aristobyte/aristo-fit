import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AccessibilityInfo, LayoutAnimation } from "react-native";

const MotionContext = createContext(true);
export function useReducedMotion() {
  return useContext(MotionContext);
}
export function MotionProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(true);
  useEffect(function () {
    let active = true;
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    async function load() {
      try {
        const value = await AccessibilityInfo.isReduceMotionEnabled();
        if (active) setReduced(value);
      } catch {
        if (active) setReduced(true);
      }
    }
    void load();
    return function () {
      active = false;
      subscription.remove();
    };
  }, []);
  return <MotionContext.Provider value={reduced}>{children}</MotionContext.Provider>;
}
export function useMotion() {
  const reduced = useContext(MotionContext);
  return function animate() {
    if (!reduced)
      LayoutAnimation.configureNext(
        LayoutAnimation.create(
          240,
          LayoutAnimation.Types.easeInEaseOut,
          LayoutAnimation.Properties.opacity,
        ),
      );
  };
}
