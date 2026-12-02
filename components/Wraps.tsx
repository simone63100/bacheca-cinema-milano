import { CATEGORY_LABEL, type Category } from "@/lib/categories";

/** Candy-wrapper labels: colour from the category, but the text always carries the meaning. */
export function Wraps({ cats, className }: { cats: Category[]; className?: string }) {
  if (!cats.length) return null;
  return (
    <span className={`wraps${className ? ` ${className}` : ""}`}>
      {cats.map((c) => (
        <span key={c} className={`wrap wrap-${c}`}>
          {CATEGORY_LABEL[c]}
        </span>
      ))}
    </span>
  );
}
