import { useEffect } from "react";

// Non-blocking fallback component kept only for backwards import compatibility.
const WelcomeScreen = ({ onLoadingComplete }) => {
  useEffect(() => {
    onLoadingComplete?.();
  }, [onLoadingComplete]);

  return null;
};

export default WelcomeScreen;
