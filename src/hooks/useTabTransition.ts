import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

/**
 * Plays the tab transition once when navigation was started from a tab link.
 * The flag is cleared from history immediately so re-renders and refreshes
 * never replay the animation.
 */
export function useTabTransition(flag: string) {
  const location = useLocation();
  const navigate = useNavigate();
  const wants = Boolean((location.state as Record<string, unknown> | null)?.[flag]);
  const [show, setShow] = useState(wants);

  useEffect(() => {
    if (!wants) return;
    setShow(true);
    navigate(location.pathname + location.search, { replace: true, state: null });
  }, [wants, location.pathname, location.search, navigate]);

  return [show, () => setShow(false)] as const;
}
