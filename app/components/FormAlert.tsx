import { Children, type ReactNode } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";

// Form-level message, e.g. an API error that doesn't belong to one field
export default function FormAlert({
  children,
  tone = "error",
}: {
  children?: ReactNode;
  tone?: "error" | "success";
}) {
  // toArray drops undefined/false, so `{error}{error && <Link/>}` with no error renders nothing
  if (Children.toArray(children).length === 0) return null;
  const isError = tone === "error";
  const Icon = isError ? CircleAlert : CircleCheck;
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`mb-4 flex items-start gap-2 rounded-md border px-3 py-2.5 text-sm ${
        isError
          ? "border-danger/40 bg-danger/10 text-danger"
          : "border-success/40 bg-success/10 text-success"
      }`}
    >
      <Icon size={16} className="mt-0.5 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
