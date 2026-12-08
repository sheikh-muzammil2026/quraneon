"use client";

import { ToastContainer } from "react-toastify";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { LanguageProvider, useLanguage } from "@/context/LanguageContext";
import RouteProgressBar from "@/components/shared/RouteProgressBar";

function AppToastContainer() {
  const { isDark } = useTheme();
  const { isRtl } = useLanguage();

  return (
    <ToastContainer
      position={isRtl ? "top-left" : "top-right"}
      rtl={isRtl}
      theme={isDark ? "dark" : "light"}
      autoClose={3500}
      newestOnTop
    />
  );
}

export default function Providers({ children }) {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <RouteProgressBar />
        {children}
        <AppToastContainer />
      </LanguageProvider>
    </ThemeProvider>
  );
}
