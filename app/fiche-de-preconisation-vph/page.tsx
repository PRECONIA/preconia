import { DocumentVphPage, documentVphMetadata } from "@/components/preconia/DocumentVphPage";

export const metadata = documentVphMetadata("fiche-de-preconisation-vph");

export default function Page() {
  return <DocumentVphPage slug="fiche-de-preconisation-vph" />;
}
