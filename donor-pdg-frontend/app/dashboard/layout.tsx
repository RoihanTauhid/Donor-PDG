import React from "react";
import DashboardLayoutWrapper from "@/components/user/DashboardLayoutWrapper";

export default function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardLayoutWrapper>
      {children}
    </DashboardLayoutWrapper>
  );
}
