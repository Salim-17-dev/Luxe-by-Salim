import { memo } from "react";
import ProductCard from "./ProductCard";
import Carousel from "./Carousel";

function ProductCarouselSectionComponent({ title, badge, products, className = "" }) {
  if (!products?.length) return null;

  return (
    <section className={`py-8 ${className}`}>
      <div className="mb-5 flex items-center gap-3">
        <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">{title}</h2>
        {badge}
      </div>
      <Carousel>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </Carousel>
    </section>
  );
}

const ProductCarouselSection = memo(ProductCarouselSectionComponent);
export default ProductCarouselSection;
