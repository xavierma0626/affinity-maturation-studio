import { Link } from "react-router-dom";
import { Dna } from "lucide-react";

interface AppHeaderProps {
  current: "概览" | "候选库" | "突变设计" | "实验计划" | "报告";
}

const navItems = [
  { label: "概览", to: "/" },
  { label: "候选库", to: "/candidates" },
  { label: "突变设计", to: "/mutation-design" },
  { label: "实验计划", to: "/results" },
  { label: "报告", to: "/results" },
] as const;

const AppHeader = ({ current }: AppHeaderProps) => {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-6 py-3">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary text-primary-foreground shadow-glow">
            <Dna className="h-5 w-5" strokeWidth={2.5} />
          </div>
          <div className="leading-tight">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              AffinityLab
            </p>
            <p className="text-sm font-semibold text-foreground">Antibody Maturation Suite</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                current === item.label
                  ? "bg-secondary font-medium text-foreground"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden text-right md:block">
            <p className="text-xs text-muted-foreground">负责人</p>
            <p className="text-sm font-medium text-foreground">Dr. XXX</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-accent text-sm font-semibold text-accent-foreground">
            X
          </div>
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
