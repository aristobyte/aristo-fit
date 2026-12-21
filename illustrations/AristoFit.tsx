import { Platform } from "react-native";
import { useId } from "react";
import Svg, { Defs, FeDropShadow, Filter, LinearGradient, Path, Stop } from "react-native-svg";
import { Constants } from "@/constants";

const crimsonStops = [
  [0, Constants.Colors.CRIMSON],
  [0.5, Constants.Colors.SCARLET],
  [0.6, Constants.Colors.VERMILION],
  [0.8, Constants.Colors.FLAME],
  [1, Constants.Colors.PERSIMMON],
] as const;

const goldStops = [
  [0, Constants.Colors.GOLD],
  [0.2, Constants.Colors.AMBER],
  [0.6, Constants.Colors.TANGERINE],
  [1, Constants.Colors.ORANGE],
] as const;

export const AristoFit = ({ width = 96 }: { width?: number }) => {
  const shadows = Platform.OS !== "android";
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <Svg accessible={false} width={width} height={(width * 235.9) / 420.4} viewBox="0 0 420.4 235.9">
      <Defs>
        <LinearGradient
          id={id + "-right"}
          gradientUnits="userSpaceOnUse"
          x1="430"
          y1="162.7"
          x2="385.2"
          y2="118"
        >
          {crimsonStops.map(([offset, color]) => (
            <Stop key={offset} offset={offset} stopColor={color} />
          ))}
        </LinearGradient>
        <LinearGradient
          id={id + "-left"}
          gradientUnits="userSpaceOnUse"
          x1="7.5"
          y1="88.9"
          x2="132.2"
          y2="225.8"
        >
          {goldStops.map(([offset, color]) => (
            <Stop key={offset} offset={offset} stopColor={color} />
          ))}
        </LinearGradient>
        <LinearGradient
          id={id + "-bottom-right"}
          gradientUnits="userSpaceOnUse"
          x1="343.4"
          y1="251.2"
          x2="250.7"
          y2="158.4"
        >
          {crimsonStops.map(([offset, color]) => (
            <Stop key={offset} offset={offset} stopColor={color} />
          ))}
        </LinearGradient>
        <LinearGradient
          id={id + "-top-left"}
          gradientUnits="userSpaceOnUse"
          x1="119.7"
          y1="12.8"
          x2="361.9"
          y2="278.7"
        >
          {goldStops.map(([offset, color]) => (
            <Stop key={offset} offset={offset} stopColor={color} />
          ))}
        </LinearGradient>
        {shadows && (
          <>
            <Filter
              id={id + "-lower"}
              x="22"
              y="-24.1"
              width="387"
              height="296"
              filterUnits="userSpaceOnUse"
            >
              <FeDropShadow
                dx={5}
                dy={6}
                stdDeviation={10}
                floodColor={Constants.Colors.CHARCOAL}
                floodOpacity={0.2}
              />
            </Filter>
            <Filter
              id={id + "-upper"}
              x="12"
              y="-35.1"
              width="377"
              height="252"
              filterUnits="userSpaceOnUse"
            >
              <FeDropShadow
                dx={-5}
                dy={-5}
                stdDeviation={10}
                floodColor={Constants.Colors.CHARCOAL}
                floodOpacity={0.2}
              />
            </Filter>
          </>
        )}
      </Defs>
      <Path
        fill={`url(#${id}-right)`}
        d="M381.8,43.7h-4.2c-2,0-3.9.1-5.8.4v147.7c1.9.3,3.8.4,5.8.4h4.2c21.4,0,38.7-16.8,38.7-37.5v-73.5c0-20.7-17.3-37.5-38.7-37.5Z"
      />
      <Path
        fill={`url(#${id}-left)`}
        d="M47.3,191.8s0,0,0,0V44.1s0,0,0,0h0c-1.8-.3-3.7-.4-5.6-.4h-4.1C16.8,43.7,0,60.5,0,81.2v73.5c0,20.7,16.8,37.5,37.6,37.5h4.1c1.9,0,3.8-.1,5.6-.4h0Z"
      />
      <Path
        fill={`url(#${id}-bottom-right)`}
        filter={shadows ? `url(#${id}-lower)` : undefined}
        d="M373.1,44.1v-11.1c0-17-12.9-31.1-29.5-32.8C341.2.1,338.9,0,336.5,0c3.6,2.1,10.1,6.7,14.9,14.8,6.6,11.4,5.7,22.6,5.3,26.9-1.9,18.8-14.8,31.2-26.4,42.3-9,8.7-25.5,22.1-51,31.6h6.4v11.5h-46.6l-13.5,25.4c-2.3,4.4-8.8,4-10.5-.7l-8.7-24.1c-40.4,3.9-80.6,6.2-111.7,19.2-10.5,4.4-41.7,17.5-47,42.5-.2,1-.3,1.8-.4,2.2,0,0,0,0,0,0v11.1c0,18.2,14.8,33,33,33h13.2c18.2,0,33-14.8,33-33v-12s0-7.2,0-7.2c0-6.8,5.5-12.4,12.4-12.4h142.7c6.8,0,12.4,5.5,12.4,12.4v19.1c0,18.2,14.8,33,33,33h13.2c18.2,0,33-14.8,33-33v-11.1s0,0,0,0c0-49.2,0-98.5,0-147.7Z"
      />
      <Path
        fill={`url(#${id}-top-left)`}
        filter={shadows ? `url(#${id}-upper)` : undefined}
        d="M94.7,147.1c31.1-13,71.3-15.3,111.7-19.2l-7.5-20.6-9,17c-1,1.9-3,3.1-5.1,3.1h-50.1v-11.5h46.6l13.5-25.4c2.3-4.4,8.8-4,10.5.7l16.2,44.7,9-17c1-1.9,3-3.1,5.1-3.1h43.6c21.1-6.1,40.4-15.2,56.4-29.5,8.1-7.3,30.7-27.5,27.7-52.3-2-16.9-15-28.5-21.9-33.7.7,0,1.4,0,2.1,0-1.1-.1-2.3-.2-3.5-.2h-13.2c-18.2,0-33,14.8-33,33v18.8c0,6.8-5.5,12.4-12.4,12.4h-142.7c-6.8,0-12.4-5.5-12.4-12.4v-18.8C126.5,14.8,111.7,0,93.5,0h-13.2C62.1,0,47.3,14.8,47.3,33v11.1s0,0,0,0v147.7c0-.5.2-1.3.4-2.2,5.3-24.9,36.4-38,47-42.5Z"
      />
    </Svg>
  );
};
