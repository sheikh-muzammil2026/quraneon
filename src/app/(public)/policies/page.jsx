import { siteConfig } from "@/config/siteConfig";
import PoliciesClient from "@/components/public/policies/PoliciesClient";

export const metadata = {
  title: `Institutional Policies & Guidelines - ${siteConfig.identity.name.en}`,
  description: siteConfig.pageMetadata.policies.description,
};

export default function PoliciesPage() {
  return <PoliciesClient />;
}
