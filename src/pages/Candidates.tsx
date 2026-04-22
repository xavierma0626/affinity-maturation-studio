import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Download,
  FlaskConical,
  Info,
  ChevronRight,
  Dna,
  ArrowUpDown,
  ChevronLeft,
  SlidersHorizontal,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Pause,
} from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Action = "design" | "experiment" | "hold";
type Evidence = "高" | "中" | "低";

interface Candidate {
  id: string;
  target: string;
  tags: string[];
  potential: number; // 提升潜力分 0-100 (higher = better)
  devRisk: number; // 可开发性风险 0-100 (lower = better)
  immRisk: number; // 人源性风险 0-100 (lower = better)
  evidence: Evidence;
  action: Action;
  hasMutation: boolean;
  hasExperiment: boolean;
}

const data: Candidate[] = [
  { id: "mAb-01", target: "HER2", tags: ["高优先级"], potential: 82, devRisk: 35, immRisk: 20, evidence: "中", action: "design", hasMutation: true, hasExperiment: true },
  { id: "mAb-02", target: "HER2", tags: ["待实验"], potential: 69, devRisk: 58, immRisk: 18, evidence: "中", action: "experiment", hasMutation: true, hasExperiment: false },
  { id: "mAb-03", target: "HER2", tags: ["低优先级"], potential: 41, devRisk: 77, immRisk: 44, evidence: "低", action: "hold", hasMutation: false, hasExperiment: false },
  { id: "mAb-04", target: "HER2", tags: ["高优先级"], potential: 78, devRisk: 28, immRisk: 22, evidence: "高", action: "design", hasMutation: true, hasExperiment: true },
  { id: "mAb-05", target: "HER2", tags: [], potential: 64, devRisk: 49, immRisk: 31, evidence: "中", action: "experiment", hasMutation: true, hasExperiment: false },
  { id: "mAb-06", target: "HER2", tags: ["低优先级"], potential: 38, devRisk: 71, immRisk: 52, evidence: "低", action: "hold", hasMutation: false, hasExperiment: false },
  { id: "mAb-07", target: "HER2", tags: ["高优先级"], potential: 86, devRisk: 31, immRisk: 19, evidence: "高", action: "design", hasMutation: true, hasExperiment: true },
];

// 0-100 score → tone (higher better for potential, lower better for risks)
const scoreTone = (n: number, inverse = false) => {
  const v = inverse ? 100 - n : n;
  if (v >= 70) return { bar: "bg-success", text: "text-success", bg: "bg-success/10" };
  if (v >= 45) return { bar: "bg-warning", text: "text-warning-foreground", bg: "bg-warning/15" };
  return { bar: "bg-destructive", text: "text-destructive", bg: "bg-destructive/10" };
};

const evidenceStyles: Record<Evidence, string> = {
  高: "bg-success/10 text-success ring-success/30",
  中: "bg-warning/15 text-warning-foreground ring-warning/40",
  低: "bg-muted text-muted-foreground ring-border",
};

const actionMeta: Record<Action, { label: string; icon: typeof FlaskConical; cls: string }> = {
  design: {
    label: "进入突变设计",
    icon: Dna,
    cls: "bg-primary text-primary-foreground hover:bg-primary/90",
  },
  experiment: {
    label: "先补实验",
    icon: FlaskConical,
    cls: "bg-accent text-accent-foreground hover:bg-accent/90",
  },
  hold: {
    label: "暂缓推进",
    icon: Pause,
    cls: "bg-secondary text-secondary-foreground hover:bg-secondary/70 ring-1 ring-inset ring-border",
  },
};

const ScoreCell = ({ value, inverse = false }: { value: number; inverse?: boolean }) => {
  const t = scoreTone(value, inverse);
  return (
    <div className="flex items-center gap-3 min-w-[140px]">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
        <div className={`h-full ${t.bar} transition-all`} style={{ width: `${value}%` }} />
      </div>
      <span className={`font-mono-data text-sm font-semibold tabular-nums ${t.text} w-8 text-right`}>
        {value}
      </span>
    </div>
  );
};

const FilterChip = ({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
}) => (
  <button
    onClick={onClick}
    className={`group inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition-all ${
      active
        ? "border-primary bg-primary text-primary-foreground shadow-glow"
        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
    }`}
  >
    <span
      className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
        active ? "border-primary-foreground bg-primary-foreground" : "border-muted-foreground/40"
      }`}
    >
      {active && <CheckCircle2 className="h-3 w-3 text-primary" strokeWidth={3} />}
    </span>
    {children}
    {count !== undefined && (
      <span
        className={`font-mono-data rounded-full px-1.5 text-xs font-semibold ${
          active ? "bg-primary-foreground/20" : "bg-secondary text-foreground"
        }`}
      >
        {count}
      </span>
    )}
  </button>
);

const Candidates = () => {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({
    highPriority: false,
    lowRisk: false,
    hasMutation: false,
    hasExperiment: false,
  });

  const counts = useMemo(
    () => ({
      highPriority: data.filter((d) => d.tags.includes("高优先级")).length,
      lowRisk: data.filter((d) => d.devRisk < 45 && d.immRisk < 30).length,
      hasMutation: data.filter((d) => d.hasMutation).length,
      hasExperiment: data.filter((d) => d.hasExperiment).length,
    }),
    [],
  );

  const filtered = useMemo(() => {
    return data.filter((c) => {
      if (
        query &&
        !`${c.id} ${c.target} ${c.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase())
      )
        return false;
      if (filters.highPriority && !c.tags.includes("高优先级")) return false;
      if (filters.lowRisk && !(c.devRisk < 45 && c.immRisk < 30)) return false;
      if (filters.hasMutation && !c.hasMutation) return false;
      if (filters.hasExperiment && !c.hasExperiment) return false;
      return true;
    });
  }, [query, filters]);

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* TOP NAV */}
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
            {[
              { n: "概览", to: "/" },
              { n: "候选库", to: "/candidates" },
              { n: "突变设计", to: "#" },
              { n: "实验计划", to: "#" },
              { n: "报告", to: "#" },
            ].map((item) => (
              <Link
                key={item.n}
                to={item.to}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  item.n === "候选库"
                    ? "bg-secondary font-medium text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                }`}
              >
                {item.n}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-accent text-sm font-semibold text-accent-foreground">
              X
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 py-8">
        {/* BREADCRUMB + TITLE + ACTIONS */}
        <section className="mb-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-foreground">
              <ChevronLeft className="h-3.5 w-3.5" />
              返回概览
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-mono-data text-foreground">HER2-mAb-01</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span>候选库</span>
          </div>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                候选抗体列表
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                共 <span className="font-mono-data font-semibold text-foreground">{data.length}</span> 个候选 · 当前匹配{" "}
                <span className="font-mono-data font-semibold text-foreground">{filtered.length}</span> 个
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" className="gap-1.5">
                <Download className="h-4 w-4" />
                批量导出
              </Button>
              <Button size="sm" className="gap-1.5 bg-primary hover:bg-primary/90">
                <FlaskConical className="h-4 w-4" />
                新建实验批次
              </Button>
              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
                <Info className="h-4 w-4" />
                查看排序逻辑
              </Button>
            </div>
          </div>
        </section>

        {/* SEARCH + FILTERS CARD */}
        <section className="mb-5 rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索候选 ID / 靶点 / 标签"
                className="pl-9 h-10 bg-surface-sunken border-border"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground lg:ml-auto">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>筛选条件</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
            <FilterChip
              active={filters.highPriority}
              onClick={() => setFilters((f) => ({ ...f, highPriority: !f.highPriority }))}
              count={counts.highPriority}
            >
              只看高优先级
            </FilterChip>
            <FilterChip
              active={filters.lowRisk}
              onClick={() => setFilters((f) => ({ ...f, lowRisk: !f.lowRisk }))}
              count={counts.lowRisk}
            >
              只看低风险
            </FilterChip>
            <FilterChip
              active={filters.hasMutation}
              onClick={() => setFilters((f) => ({ ...f, hasMutation: !f.hasMutation }))}
              count={counts.hasMutation}
            >
              只看已生成突变建议
            </FilterChip>
            <FilterChip
              active={filters.hasExperiment}
              onClick={() => setFilters((f) => ({ ...f, hasExperiment: !f.hasExperiment }))}
              count={counts.hasExperiment}
            >
              只看已有实验结果
            </FilterChip>
          </div>
        </section>

        {/* TABLE */}
        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-sunken">
                  {[
                    { l: "候选 ID", sort: true },
                    { l: "靶点", sort: false },
                    { l: "提升潜力分", sort: true },
                    { l: "可开发性风险", sort: true },
                    { l: "人源性风险", sort: true },
                    { l: "证据等级", sort: false },
                    { l: "推荐动作", sort: false },
                  ].map((h) => (
                    <th
                      key={h.l}
                      className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {h.l}
                        {h.sort && <ArrowUpDown className="h-3 w-3 opacity-50" />}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, i) => {
                  const a = actionMeta[c.action];
                  const ActionIcon = a.icon;
                  return (
                    <tr
                      key={c.id}
                      className={`group border-b border-border/60 transition-colors hover:bg-surface-sunken/60 ${
                        i % 2 === 1 ? "bg-surface-sunken/30" : ""
                      }`}
                    >
                      {/* ID */}
                      <td className="px-5 py-4">
                        <Link
                          to={`/candidates/${c.id}`}
                          className="flex items-center gap-2.5 group/id"
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary transition-colors group-hover/id:bg-primary group-hover/id:text-primary-foreground">
                            <Dna className="h-4 w-4" strokeWidth={2.5} />
                          </div>
                          <div className="leading-tight">
                            <p className="font-mono-data text-sm font-semibold text-foreground group-hover/id:text-primary group-hover/id:underline">
                              {c.id}
                            </p>
                            {c.tags.length > 0 && (
                              <p className="text-[11px] text-muted-foreground">
                                {c.tags.join(" · ")}
                              </p>
                            )}
                          </div>
                        </Link>
                      </td>

                      {/* Target */}
                      <td className="px-5 py-4">
                        <span className="font-mono-data inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">
                          {c.target}
                        </span>
                      </td>

                      {/* Potential */}
                      <td className="px-5 py-4">
                        <ScoreCell value={c.potential} />
                      </td>

                      {/* Dev risk */}
                      <td className="px-5 py-4">
                        <ScoreCell value={c.devRisk} inverse />
                      </td>

                      {/* Imm risk */}
                      <td className="px-5 py-4">
                        <ScoreCell value={c.immRisk} inverse />
                      </td>

                      {/* Evidence */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${evidenceStyles[c.evidence]}`}
                        >
                          {c.evidence}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-5 py-4">
                        <button
                          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${a.cls}`}
                        >
                          <ActionIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
                          {a.label}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
              <AlertTriangle className="h-8 w-8 text-muted-foreground/50" />
              <p className="text-sm font-medium text-foreground">没有匹配的候选抗体</p>
              <p className="text-xs text-muted-foreground">尝试调整筛选条件或清空搜索框</p>
            </div>
          )}

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-sunken px-5 py-3">
            <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              最近更新：<span className="font-mono-data text-foreground">2026-04-22 09:31</span>
            </p>
            <p className="text-xs text-muted-foreground">
              排序依据：综合得分 = 提升潜力 × 0.5 − 风险加权 × 0.3 + 证据 × 0.2
            </p>
          </div>
        </section>

        <footer className="mt-10 border-t border-border pt-6 pb-4">
          <p className="text-center text-xs text-muted-foreground">
            AffinityLab · Antibody Affinity Maturation Platform · v2.4.1
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Candidates;
