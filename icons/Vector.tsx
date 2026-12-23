import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Animated, {
  cancelAnimation,
  Easing,
  runOnJS,
  useAnimatedProps,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { G, type SvgProps } from "react-native-svg";
import { durations, partMatrix, type Motion } from "./motion";

export { Circle, Path, Rect } from "react-native-svg";
export const IconActivation = createContext(0);
const Progress = createContext<SharedValue<number> | null>(null);
const AnimatedGroup = Animated.createAnimatedComponent(G<{ matrix?: number[] }>);

type PartProps = Motion & { children: ReactNode };
const MovingPart = ({ progress, children, ...motion }: PartProps & { progress: SharedValue<number> }) => {
  const animatedProps = useAnimatedProps(() => ({ matrix: partMatrix(progress.value, motion) }));
  return <AnimatedGroup animatedProps={animatedProps}>{children}</AnimatedGroup>;
};

export const Part = (props: PartProps) => {
  const progress = useContext(Progress);
  return progress ? <MovingPart {...props} progress={progress} /> : <>{props.children}</>;
};

const Playback = ({
  children,
  duration,
  finish,
}: {
  children: ReactNode;
  duration: number;
  finish: () => void;
}) => {
  const progress = useSharedValue(0);
  useLayoutEffect(() => {
    progress.value = withTiming(1, { duration, easing: Easing.linear }, (finished) => {
      if (finished) runOnJS(finish)();
    });
    return () => cancelAnimation(progress);
  }, [duration, finish, progress]);
  return (
    <Progress.Provider value={progress}>
      <MovingPart progress={progress} y={-0.8} scale={1.045} peak={0.35}>
        {children}
      </MovingPart>
    </Progress.Provider>
  );
};

const Vector = ({ children, pace = "normal", ...props }: SvgProps & { pace?: keyof typeof durations }) => {
  const pulse = useContext(IconActivation);
  const previous = useRef(pulse);
  const [playing, setPlaying] = useState(false);
  const finish = useCallback(() => setPlaying(false), []);
  useLayoutEffect(() => {
    if (pulse !== previous.current) {
      previous.current = pulse;
      setPlaying(pulse !== 0);
    }
  }, [pulse]);
  return (
    <Svg accessible={false} {...props}>
      {playing && pulse ? (
        <Playback duration={durations[pace]} finish={finish}>
          {children}
        </Playback>
      ) : (
        children
      )}
    </Svg>
  );
};

export default Vector;
