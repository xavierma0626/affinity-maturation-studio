import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Dna,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  SlidersHorizontal,
  Filter,
  Layers,
  Atom,
  Download,
  Grid3x3,
  FlaskConical,
  CheckCircle2,
  Zap,
  Target,
  Telescope,
  ArrowRight,
} from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Button } from "@/components/ui/button";

type Mode = "single" | "multi" | "combo";
type Region = "cdr" | "cdr-near" | "framework";
type Count = 12 | 24 | 48;

const RadioCard = <T,>({
  selected,
  value,
  onSelect,
  children,
}: {
  selected: boolean;
  value: T;
  onSelect: (v: T) => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    onClick={() => onSelect(value)}
    className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm transition-all ${
      selected
        ? "border-primary bg-primary/5 text-foreground shadow-glow"
        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
    }`}
  >
    <span
      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
        selected ? "border-primary" : "border-muted-foreground/40"
      }`}
    >
      {selected && <span className="h-2 w-2 rounded-full bg-primary" />}
    </span>
    <span className="flex-1">{children}</span>
  </button>
);

const Toggle = ({
  active,
  onToggle,
  label,
}: {
  active: boolean;
  onToggle: () => void;
  label: string;
}) => (
  <label
    className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2.5 transition-all ${
      active ? "border-primary/40 bg-primary/5" : "border-border bg-card hover:border-primary/30"
    }`}
  >
    <span className={`text-sm ${active ? "text-foreground font-medium" : "text-muted-foreground"}`}>
      {label}
    </span>
    <button
      type="button"
      onClick={onToggle}
      className={`relative h-5 w-9 rounded-full transition-colors ${
        active ? "bg-primary" : "bg-secondary"
      }`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-full bg-card shadow transition-transform ${
          active ? "translate-x-4" : "translate-x-0.5"
        }`}
      />
    </button>
  </label>
);

const FieldLabel = ({ children, hint }: { children: React.ReactNode; hint?: string }) => (
  <div className="mb-2 flex items-baseline justify-between">
    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
      {children}
    </p>
    {hint && <span className="text-[11px] text-muted-foreground/70">{hint}</span>}
  </div>
);

interface Plan {
  key: "A" | "B" | "C";
  count: number;
  goal: string;
  feature: string;
  icon: typeof Zap;
  tone: "primary" | "accent" | "info";
}

const plans: Plan[] = [
  {
    key: "A",
    count: 12,
    goal: "快速验证关键位点",
    feature: "成本低，适合首轮筛选",
    icon: Zap,
    tone: "primary",
  },
  {
    key: "B",
    count: 24,
    goal: "覆盖更多可疑位点",
    feature: "平衡探索和成本",
    icon: Target,
    tone: "accent",
  },
  {
    key: "C",
    count: 48,
    goal: "扩大搜索空间",
    feature: "适合已有筛选能力的团队",
    icon: Telescope,
    tone: "info",
  },
];

const variants = [
  {
    name: "mAb-01-V01",
    mutations: ["H98F"],
    benefit: "高",
    risk: "中",
    reason: "重点位点，结构与序列共同支持",
  },
  {
    name: "mAb-01-V02",
    mutations: ["H100AT"],
    benefit: "中",
    risk: "低",
    reason: "保守替换，适合首轮验证",
  },
  {
    name: "mAb-01-V03",
    mutations: ["L32Y"],
    benefit: "中",
    risk: "中",
    reason: "与公开相似先例接近",
  },
];

const benefitChip = (b: string) => {
  if (b === "高") return "bg-success/10 text-success ring-success/30";
  if (b === "中") return "bg-warning/15 text-warning-foreground ring-warning/40";
  return "bg-muted text-muted-foreground ring-border";
};
const riskChip = (r: string) => {
  if (r === "高") return "bg-destructive/10 text-destructive ring-destructive/30";
  if (r === "中") return "bg-warning/15 text-warning-foreground ring-warning/40";
  return "bg-success/10 text-success ring-success/30";
};

const MutationDesign = () => {
  const [mode, setMode] = useState<Mode>("single");
  const [region, setRegion] = useState<Region>("cdr");
  const [count, setCount] = useState<Count>(12);
  const [filters, setFilters] = useState({
    excludeAggregation: true,
    excludeImmuno: true,
    preferConservative: false,
    preferReference: true,
  });
  const [selectedPlan, setSelectedPlan] = useState<"A" | "B" | "C">("A");
  const [generated, setGenerated] = useState(true);

  const toneStyles = {
    primary: {
      ring: "ring-primary/30 border-primary/30",
      bg: "bg-primary/5",
      icon: "bg-primary text-primary-foreground",
      badge: "bg-primary/10 text-primary",
    },
    accent: {
      ring: "ring-accent/40 border-accent/30",
      bg: "bg-accent/5",
      icon: "bg-accent text-accent-foreground",
      badge: "bg-accent/15 text-accent-foreground",
    },
    info: {
      ring: "ring-info/30 border-info/30",
      bg: "bg-info/5",
      icon: "bg-info text-info-foreground",
      badge: "bg-info/10 text-info",
    },
  };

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
              { n: "突变设计", to: "/mutation-design" },
              { n: "实验计划", to: "#" },
              { n: "报告", to: "#" },
            ].map((item) => (
              <Link
                key={item.n}
                to={item.to}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  item.n === "突变设计"
                    ? "bg-secondary font-medium text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                }`}
              >
                {item.n}
              </Link>
            ))}
          </nav>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-accent text-sm font-semibold text-accent-foreground">
            X
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 py-8">
        {/* BREADCRUMB + TITLE */}
        <div className="mb-5 flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/candidates/mAb-01" className="inline-flex items-center gap-1 hover:text-foreground">
            <ChevronLeft className="h-3.5 w-3.5" />
            返回 mAb-01
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>突变设计</span>
        </div>

        <section className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              突变设计
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              基于 <span className="font-mono-data font-semibold text-foreground">mAb-01</span> 当前结构与序列假设，生成可执行的变体方案。
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-inset ring-border">
            <span className="flex h-2 w-2 animate-pulse rounded-full bg-success" />
            模型已就绪 · v2.4.1
          </div>
        </section>

        {/* MAIN GRID */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT PANEL: Design parameters */}
          <aside className="lg:col-span-4 xl:col-span-3">
            <div className="sticky top-24 rounded-2xl border border-border bg-card shadow-card">
              <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <SlidersHorizontal className="h-4 w-4" strokeWidth={2.5} />
                </div>
                <h2 className="text-base font-semibold text-foreground">设计参数</h2>
              </div>

              <div className="space-y-5 p-5">
                {/* Mode */}
                <div>
                  <FieldLabel>设计模式</FieldLabel>
                  <div className="space-y-1.5">
                    <RadioCard<Mode> selected={mode === "single"} value="single" onSelect={setMode}>
                      单点突变优先
                    </RadioCard>
                    <RadioCard<Mode> selected={mode === "multi"} value="multi" onSelect={setMode}>
                      多位点扫描
                    </RadioCard>
                    <RadioCard<Mode> selected={mode === "combo"} value="combo" onSelect={setMode}>
                      双突变组合
                    </RadioCard>
                  </div>
                </div>

                {/* Region */}
                <div>
                  <FieldLabel>允许修改区域</FieldLabel>
                  <div className="space-y-1.5">
                    <RadioCard<Region> selected={region === "cdr"} value="cdr" onSelect={setRegion}>
                      仅 CDR
                    </RadioCard>
                    <RadioCard<Region>
                      selected={region === "cdr-near"}
                      value="cdr-near"
                      onSelect={setRegion}
                    >
                      CDR + 邻近位点
                    </RadioCard>
                    <RadioCard<Region>
                      selected={region === "framework"}
                      value="framework"
                      onSelect={setRegion}
                    >
                      包含 framework
                    </RadioCard>
                  </div>
                </div>

                {/* Candidate count */}
                <div>
                  <FieldLabel>候选数量</FieldLabel>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([12, 24, 48] as const).map((n) => (
                      <button
                        key={n}
                        onClick={() => setCount(n)}
                        className={`rounded-lg border py-3 text-center transition-all ${
                          count === n
                            ? "border-primary bg-primary text-primary-foreground shadow-glow"
                            : "border-border bg-card text-foreground hover:border-primary/40"
                        }`}
                      >
                        <p className="font-mono-data text-lg font-semibold leading-none">{n}</p>
                        <p
                          className={`mt-1 text-[10px] uppercase tracking-wider ${
                            count === n ? "opacity-80" : "text-muted-foreground"
                          }`}
                        >
                          variants
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filters */}
                <div>
                  <FieldLabel>
                    <span className="inline-flex items-center gap-1.5">
                      <Filter className="h-3 w-3" />
                      过滤条件
                    </span>
                  </FieldLabel>
                  <div className="space-y-1.5">
                    <Toggle
                      active={filters.excludeAggregation}
                      onToggle={() =>
                        setFilters((f) => ({ ...f, excludeAggregation: !f.excludeAggregation }))
                      }
                      label="排除高聚集风险"
                    />
                    <Toggle
                      active={filters.excludeImmuno}
                      onToggle={() =>
                        setFilters((f) => ({ ...f, excludeImmuno: !f.excludeImmuno }))
                      }
                      label="排除高免疫风险"
                    />
                    <Toggle
                      active={filters.preferConservative}
                      onToggle={() =>
                        setFilters((f) => ({
                          ...f,
                          preferConservative: !f.preferConservative,
                        }))
                      }
                      label="优先保守替换"
                    />
                    <Toggle
                      active={filters.preferReference}
                      onToggle={() =>
                        setFilters((f) => ({ ...f, preferReference: !f.preferReference }))
                      }
                      label="优先参考公开先例"
                    />
                  </div>
                </div>

                <Button
                  onClick={() => setGenerated(true)}
                  className="w-full gap-2 bg-gradient-primary text-primary-foreground shadow-elevated hover:opacity-90"
                  size="lg"
                >
                  <Sparkles className="h-4 w-4" />
                  生成突变方案
                </Button>
                <p className="text-center text-[11px] text-muted-foreground">
                  预计耗时 ~ 12 秒 · 使用结构 + 序列模型
                </p>
              </div>
            </div>
          </aside>

          {/* RIGHT: Results */}
          <section className="lg:col-span-8 xl:col-span-9 space-y-6">
            {/* Plan cards */}
            <div>
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-base font-semibold text-foreground">推荐突变方案</h2>
                <span className="text-xs text-muted-foreground">
                  共 3 个方案 · 选中后将下方表格联动展示
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {plans.map((p) => {
                  const isSel = selectedPlan === p.key;
                  const t = toneStyles[p.tone];
                  const Icon = p.icon;
                  return (
                    <button
                      key={p.key}
                      onClick={() => setSelectedPlan(p.key)}
                      className={`group relative overflow-hidden rounded-xl border p-5 text-left shadow-card transition-all hover:shadow-elevated ${
                        isSel
                          ? `${t.ring} ${t.bg} ring-2`
                          : "border-border bg-card hover:border-primary/30"
                      }`}
                    >
                      {isSel && (
                        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                          <CheckCircle2 className="h-3 w-3" strokeWidth={3} />
                          已选中
                        </span>
                      )}

                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-lg ${t.icon}`}
                      >
                        <Icon className="h-4 w-4" strokeWidth={2.5} />
                      </div>

                      <div className="mt-4 flex items-baseline gap-2">
                        <span
                          className={`font-mono-data text-xs font-semibold uppercase tracking-wider rounded px-1.5 py-0.5 ${t.badge}`}
                        >
                          方案 {p.key}
                        </span>
                      </div>
                      <p className="mt-2 font-mono-data text-3xl font-semibold tracking-tight text-foreground">
                        {p.count}
                        <span className="ml-1 text-sm font-normal text-muted-foreground">个变体</span>
                      </p>

                      <div className="mt-4 space-y-1.5 border-t border-border/60 pt-3 text-sm">
                        <p className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                          <span>
                            <span className="text-muted-foreground">目标：</span>
                            <span className="text-foreground">{p.goal}</span>
                          </span>
                        </p>
                        <p className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                          <span>
                            <span className="text-muted-foreground">特点：</span>
                            <span className="text-foreground">{p.feature}</span>
                          </span>
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Variant table */}
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Atom className="h-4 w-4" strokeWidth={2.5} />
                  </div>
                  <div className="leading-tight">
                    <h3 className="text-base font-semibold text-foreground">
                      方案 {selectedPlan} · 变体明细
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      显示前 3 个变体（共{" "}
                      {plans.find((p) => p.key === selectedPlan)?.count} 个）
                    </p>
                  </div>
                </div>
                <span className="font-mono-data text-xs text-muted-foreground">
                  生成时间 2026-04-22 09:42
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-surface-sunken text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <th className="px-5 py-3">变体名</th>
                      <th className="px-5 py-3">突变组合</th>
                      <th className="px-5 py-3">预期收益</th>
                      <th className="px-5 py-3">风险等级</th>
                      <th className="px-5 py-3">推荐原因</th>
                    </tr>
                  </thead>
                  <tbody>
                    {variants.map((v, i) => (
                      <tr
                        key={v.name}
                        className={`border-b border-border/60 transition-colors hover:bg-surface-sunken/60 ${
                          i % 2 === 1 ? "bg-surface-sunken/30" : ""
                        }`}
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                              <Dna className="h-4 w-4" strokeWidth={2.5} />
                            </div>
                            <span className="font-mono-data text-sm font-semibold text-foreground">
                              {v.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1">
                            {v.mutations.map((m) => (
                              <span
                                key={m}
                                className="font-mono-data inline-flex items-center rounded-md bg-accent/15 px-2 py-1 text-xs font-semibold text-accent-foreground ring-1 ring-inset ring-accent/30"
                              >
                                {m}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${benefitChip(v.benefit)}`}
                          >
                            {v.benefit}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${riskChip(v.risk)}`}
                          >
                            {v.risk}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-sm text-muted-foreground">{v.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Footer actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-sunken px-5 py-4">
                <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Layers className="h-3.5 w-3.5" />
                  方案 {selectedPlan} ·{" "}
                  <span className="font-mono-data text-foreground">
                    {plans.find((p) => p.key === selectedPlan)?.count}
                  </span>{" "}
                  个变体已就绪
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Download className="h-4 w-4" />
                    导出 Excel
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Grid3x3 className="h-4 w-4" />
                    生成实验板布局
                  </Button>
                  <Button size="sm" className="gap-1.5 bg-primary hover:bg-primary/90">
                    <FlaskConical className="h-4 w-4" />
                    加入实验批次
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </div>

        <footer className="mt-12 border-t border-border pt-6 pb-4">
          <p className="text-center text-xs text-muted-foreground">
            AffinityLab · Antibody Affinity Maturation Platform · v2.4.1
          </p>
        </footer>
      </main>
    </div>
  );
};

export default MutationDesign;
