"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RiwayatButuhDarahRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard/permintaan-darah");
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-3"></div>
      <p className="text-sm text-grey-medium">Mengalihkan ke halaman Permintaan Darah...</p>
    </div>
  );
}
