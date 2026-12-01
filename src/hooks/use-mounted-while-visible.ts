import { useState } from "react";

export function useMountedWhileVisible(
  visible: boolean,
): [mounted: boolean, unmount: () => void] {
  const [mounted, setMounted] = useState(visible);
  if (visible && !mounted) setMounted(true);
  return [mounted, () => setMounted(false)];
}
