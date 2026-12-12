import { forwardRef } from "react";

const Card = forwardRef(function Card(
  { as: Component = "div", className = "", children, ...props },
  ref
) {
  return (
    <Component
      ref={ref}
      className={`rounded-3xl border border-line bg-white text-ink ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
});

export default Card;
