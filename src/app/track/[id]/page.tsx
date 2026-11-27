import { Suspense } from "react";
import Track from "@/components/Track";
export const metadata = { title: "Your order", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <Suspense><Track id={id} /></Suspense>; }
