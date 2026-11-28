import type { Author } from "@/app/utils/types";
import { fullName, initials } from "@/app/utils/format";

const sizes = {
  sm: "h-7 w-7 text-[10px]",
  md: "h-9 w-9 text-xs",
  lg: "h-11 w-11 text-sm",
};

// A few calm tints from the palette, picked from the name so each person keeps one color
const tints = ["bg-primary/70", "bg-[#8a6fd1]/70", "bg-[#4d7fa8]/70", "bg-[#a8577e]/70", "bg-[#5f8f6e]/70"];

function tintFor(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return tints[Math.abs(hash) % tints.length];
}

export default function Avatar({
  person,
  size = "md",
}: {
  person?: Pick<Author, "firstName" | "lastName"> | null;
  size?: keyof typeof sizes;
}) {
  const name = fullName(person);
  return (
    <span
      aria-hidden
      title={name}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-light ${sizes[size]} ${tintFor(name)}`}
    >
      {initials(person)}
    </span>
  );
}
