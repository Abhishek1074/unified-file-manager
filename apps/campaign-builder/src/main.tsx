import { AppShell, mount } from "@ufm/app-shell";
import { CampaignForm } from "./CampaignForm";

mount(
  <AppShell current="campaign-builder">
    <CampaignForm />
  </AppShell>
);
