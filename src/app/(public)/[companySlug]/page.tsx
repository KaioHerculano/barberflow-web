import type { Metadata } from "next";
import { formatCompanySlugTitle } from "@/features/catalog/api/catalog-api";
import { StorefrontView } from "@/features/catalog/components/storefront-view";

interface CompanyPageProps {
  readonly params: Promise<{ companySlug: string }>;
}

export async function generateMetadata({
  params,
}: CompanyPageProps): Promise<Metadata> {
  const { companySlug } = await params;
  return {
    title: `${formatCompanySlugTitle(companySlug)} | Fenix BarberShop`,
  };
}

export default async function CompanyStorefrontPage({
  params,
}: CompanyPageProps) {
  const { companySlug } = await params;
  return <StorefrontView companySlug={companySlug} />;
}
