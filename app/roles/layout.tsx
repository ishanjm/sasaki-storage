import ProtectedLayout from "@/components/layout/ProtectedLayout";

export default function RolesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedLayout>{children}</ProtectedLayout>;
}
