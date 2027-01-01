import { SiteHeader } from "@/components/site-header";

import AnimeSearch from "./anime-search";

export default function SearchPage() {
  return (
    <>
      <SiteHeader title="Search" />
      <AnimeSearch />
    </>
  );
}
