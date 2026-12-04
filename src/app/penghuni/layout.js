import PenghuniBottomNav from "@/components/navigation/PenghuniBottomNav";

export default function PenghuniLayout({ children }) {
  return (
    <div className="mx-auto min-h-screen w-full max-w-lg pb-28 sm:pt-2">
      {children}
      <PenghuniBottomNav />
    </div>
  );
}