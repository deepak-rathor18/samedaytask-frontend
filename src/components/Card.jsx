export default function Card({ children, className = "", as: Element = "section" }) {
  return (
    <Element className={`rounded-card border border-line bg-white ${className}`}>
      {children}
    </Element>
  );
}
