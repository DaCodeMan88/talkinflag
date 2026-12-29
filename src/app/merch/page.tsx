import { safeJsonLd } from "@/lib/jsonld";
import { getProducts } from "@/lib/printful";
import { ProductList } from "@/components/store/ProductList";
import { Store3D } from "@/components/store/Store3D";
import { toListProducts } from "@/lib/store/products";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Merch | Talkin Flag — Official Store",
  description: "Walk through the Talkin Flag store in 3D. T-shirts, hoodies, beanies, mini flags and more, coming soon.",
  path: "/merch",
});

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://talkinflag.com" },
    { "@type": "ListItem", "position": 2, "name": "Merch", "item": "https://talkinflag.com/merch" },
  ],
};

export default async function MerchPage() {
  const products = toListProducts(await getProducts());

  return (
    <div className="bg-brand-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbJsonLd) }}
      />
      <Store3D />
      <ProductList products={products} />
    </div>
  );
}
