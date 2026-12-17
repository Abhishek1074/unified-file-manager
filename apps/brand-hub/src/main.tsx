import { AppShell, mount } from "@ufm/app-shell";
import { BrandProfile } from "./BrandProfile";

mount(
  <AppShell current="brand-hub">
    <BrandProfile />
  </AppShell>
);
