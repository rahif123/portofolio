import { Homepage, metadata as makeMetadata } from "@/components/site";
export const metadata = makeMetadata("id");
export default function Page() {
  return <Homepage lang="id" />;
}
