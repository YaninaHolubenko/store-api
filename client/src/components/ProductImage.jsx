import React, { useState } from "react";
import { ReactComponent as PlaceholderImage } from "../assets/placeholder.svg";

const ProductImage = ({ src, alt, className }) => {
  const [isBroken, setIsBroken] = useState(false);

  if (!src || isBroken) {
    return <PlaceholderImage className={className} role="img" aria-label={alt} />;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setIsBroken(true)}
    />
  );
};

export default ProductImage;
