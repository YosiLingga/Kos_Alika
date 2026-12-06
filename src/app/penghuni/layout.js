import PenghuniBottomNav from "@/components/navigation/PenghuniBottomNav";

export default function PenghuniLayout({ children }) {
  return (
    <div className="min-h-screen w-full pb-28 md:pb-12">
      <PenghuniBottomNav />
      <div className="mx-auto w-full max-w-6xl">{children}</div>
    </div>
  );
}