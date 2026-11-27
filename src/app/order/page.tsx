import type { Metadata } from "next";
import { Suspense } from "react";
import OrderApp from "@/components/OrderApp";

export const metadata: Metadata = { title: "Order online", description: "Order The Drunken Crab for pickup or delivery. Pay online or when you pick up." };
export default function Page() { return <Suspense><OrderApp /></Suspense>; }
