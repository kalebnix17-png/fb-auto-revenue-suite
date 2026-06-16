import { Header } from "@/components/layout/header";
import { RequestBuilder } from "@/components/atlas/request-builder";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Atlas – Request Builder" };

export default function AtlasPage() {
  return (
    <div>
      <Header
        title="Atlas"
        subtitle="Build API requests with query parameters and headers"
      />
      <div className="p-6 max-w-3xl">
        <RequestBuilder />
      </div>
    </div>
  );
}
