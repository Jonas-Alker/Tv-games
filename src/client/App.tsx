import { TvApp } from "./tv/TvApp";
import { MobileApp } from "./mobile/MobileApp";

export function App() {
  const path = window.location.pathname;
  if (path.startsWith("/join")) {
    return <MobileApp />;
  }
  return <TvApp />;
}
