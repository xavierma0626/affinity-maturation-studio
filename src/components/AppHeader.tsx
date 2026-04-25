import { Link, useLocation } from "react-router-dom";
import { Dna } from "lucide-react";

const navItems = [
  { label: "序列输入", to: "/sequence-setup" },
  { label: "概览", to: "/" },
  { label: "候选库", to: "/candidates" },
  { label: "突变设计", to: "/mutation-design" },
  { label: "实验计划", to: "/results" },
  { label: "报告", to: "/reports" },
] as const;

const getCurrentLabel = (pathname: string) => {
  if (pathname.startsWith("/sequence-setup")) return "序列输入";
  if (pathname === "/") return "概览";
  if (pathname.startsWith("/candidates")) return "候选库";
  if (pathname.startsWith("/mutation-design")) return "突变设计";
  if (pathname.startsWith("/results")) return "实验计划";
  if (pathname.startsWith("/reports")) return "报告";
  return "";
};

const AppHeader = () => {
  const { pathname } = useLocation();
  const current = getCurrentLabel(pathname);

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
          {navItems.map((item) => {
            const active = current === item.label;
            return (
              <Link
                key={item.label}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-secondary font-semibold text-foreground shadow-sm ring-1 ring-inset ring-border"
                    : "text-muted-foreground hover:bg-secondary/40 hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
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
