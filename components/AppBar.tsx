import InstallButton from "./InstallButton";
import LatticeLogo from "./LatticeLogo";

export default function AppBar() {
  return (
    <header className="appbar">
      <div className="wrap bar">
        <LatticeLogo />
        <span className="brand">QRisk</span>
        <span className="spacer" />
        <InstallButton />
        <span className="chip">READ-ONLY</span>
      </div>
    </header>
  );
}
