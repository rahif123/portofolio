import { Homepage, metadata as makeMetadata } from "@/components/site";
export const metadata = makeMetadata("en");
export default function Page() {
  return <Homepage lang="en" />;
}
