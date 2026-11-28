import type { Metadata } from "next";
import SendCodeForm from "./SendCodeForm";

export const metadata: Metadata = { title: "Send verification code" };

export default function Page() {
  return <SendCodeForm />;
}
