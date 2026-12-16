import { useContext } from "react";

import { ContentContext } from "../context/ContentContext";

export function useContent() {
  return useContext(ContentContext);
}
