interface Props {
  text: string;
  size?: "md" | "lg" | "xl";
  className?: string;
}

const sizes = { md: "text-xl", lg: "text-2xl md:text-3xl", xl: "text-3xl md:text-4xl" };

export function ArabicText({ text, size = "lg", className = "" }: Props) {
  return (
    <p lang="ar" dir="rtl" className={`arabic text-gold-soft ${sizes[size]} ${className}`}>
      {text}
    </p>
  );
}
