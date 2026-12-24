import { today } from "@/lib/dates";
export default function Footer() {
  return (
    <footer className="ft">
      <span>© {today().slice(0, 4)} Furnace &amp; AC Experts · Heating + Cooling + Generator</span>
      <span>Providing comfortable solutions</span>
    </footer>
  );
}
