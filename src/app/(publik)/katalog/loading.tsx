import { ProductCardSkeleton } from "@/components/publik/product-card";

export default function Loading() {
  return (
    <div className="mx-auto max-w-[1920px] px-4 pt-6 md:px-8 xl:px-16">
      <div className="skeleton h-12 w-full rounded-xl md:max-w-xl" />
      <div className="mt-4 flex gap-2">
        {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-10 w-24 rounded-full" />)}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6 xl:grid-cols-4">
        {[0, 1, 2, 3, 4, 5].map((i) => <ProductCardSkeleton key={i} />)}
      </div>
    </div>
  );
}