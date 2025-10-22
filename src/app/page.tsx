"use client";

import { ThemeProvider } from "@crayonai/react-ui";
import "@crayonai/react-ui/styles/index.css";
import { DashboardScreen } from "./components/DashboardScreen";
import { domAnimation, LazyMotion } from "framer-motion";
import { useTheme } from "./hooks/useTheme";
import { NavBar } from "./components/Navbar";

export interface CardInfo {
  text: string; // card prompt
}

export default function Home() {
  const theme = useTheme();

  return (
    <LazyMotion features={domAnimation}>
      <ThemeProvider
        mode={theme}
        theme={{ defaultChartPalette: ["#4F46E5", "#7F56D9", "#1882FF"] }}
      >
        <div className="flex flex-col h-full w-full max-h-screen" suppressHydrationWarning>
          <NavBar />

          <div className="flex w-full h-full max-h-full overflow-hidden justify-between">
            <div className="hidden md:flex w-2/3 relative bg-white items-center justify-center overflow-hidden">
              <img
                src="/image.png"
                alt="ABACUS Application Landscape"
                className="w-full h-full object-contain"
              />
            </div>
            <DashboardScreen />
          </div>
        </div>
      </ThemeProvider>
    </LazyMotion>
  );
}
