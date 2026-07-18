import Link from "next/link";

import { Button } from "@/components/ui/button";
import { StatusScreen } from "@/components/admin/status-screen";

export default function AdminNotFound() {
  return (
    <StatusScreen
      code="404"
      title="Page not found"
      description="This admin page doesn't exist or may have moved. Check the URL or head back to the dashboard."
    >
      <Button render={<Link href="/admin" />} nativeButton={false}>
        Back to dashboard
      </Button>
    </StatusScreen>
  );
}
