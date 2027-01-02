import { SiteHeader } from "@/components/site-header";

import SavedAnimeManager from "./saved-anime-manager";

export default function AdminSavedAnimePage() {
  return (
    <>
      <SiteHeader title="Saved Anime" />
      <SavedAnimeManager />
    </>
  );
}
