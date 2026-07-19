import { SalesNav } from "@/features/sales/components/sales-nav";

export default function SalesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      <SalesNav />
      {children}
    </div>
  );
}
