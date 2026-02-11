import Header from "@/components/Header";
import BalanceCards from "@/components/BalanceCards";
import ShortcutCarousel from "@/components/ShortcutCarousel";
import ExtratoCard from "@/components/ExtratoCard";

export default function Home() {
  return (
    <div className="page-container">
      <Header />
      <BalanceCards />
      <ShortcutCarousel />
      <ExtratoCard />
    </div>
  );
}
