import { Outlet, createRootRoute } from "@tanstack/react-router";

import "../styles.css";
import Sidebar from "#/components/Sidebar";
import { DrawerProvider } from "#/components/DrawerProvider";

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <DrawerProvider>
      <Outlet />
      <Sidebar />
    </DrawerProvider>
  );
}
