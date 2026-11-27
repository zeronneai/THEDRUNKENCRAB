import DemoPay from "@/components/DemoPay";
export const metadata = { title: "Preview payment", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <DemoPay id={id} />; }
