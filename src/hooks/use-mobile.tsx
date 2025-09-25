import * as React from "react"

const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    const checkSize = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };

    // Initial check
    checkSize();

    // Listener for window resize
    window.addEventListener("resize", checkSize);

    // Cleanup listener
    return () => window.removeEventListener("resize", checkSize);
  }, []);

  return isMobile;
}
