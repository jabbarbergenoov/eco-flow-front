import { Outlet, createRootRoute } from "@tanstack/react-router";

import "../styles.css";
import Sidebar from "#/components/Sidebar";
import { DrawerProvider } from "#/components/DrawerProvider";
import { ThemeProvider } from "#/contexts/ThemeContext";
import { LanguageProvider } from "#/contexts/LanguageContext";
import { ToastProvider } from "#/contexts/ToastContext";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <ToastProvider>
          <DrawerProvider>
            <Outlet />
            <Sidebar />
          </DrawerProvider>
        </ToastProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
