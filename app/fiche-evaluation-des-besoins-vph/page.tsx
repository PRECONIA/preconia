import { DocumentVphPage, documentVphMetadata } from "@/components/preconia/DocumentVphPage";

export const metadata = documentVphMetadata("fiche-evaluation-des-besoins-vph");

export default function Page() {
  return <DocumentVphPage slug="fiche-evaluation-des-besoins-vph" />;
}
