import type { Metadata } from "next";
import VerifyEmailForm from "./VerifyEmailForm";

export const metadata: Metadata = { title: "Verify email" };

export default function Page() {
  return <VerifyEmailForm />;
}
