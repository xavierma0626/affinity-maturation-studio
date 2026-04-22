import { Link, useParams } from "react-router-dom";
import {
  Dna,
  ChevronLeft,
  ChevronRight,
  ThumbsUp,
  Compass,
  AlertTriangle,
  Sparkles,
  FileCheck2,
  CheckCircle2,
  Layers,
  ShieldAlert,
  FlaskConical,
  Beaker,
  Activity,
  Info,
  ArrowRight,
  Atom,
  Microscope,
  Download,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import AppHeader from "@/components/AppHeader";

type Risk = "low" | "med" | "high";

const riskMeta: Record<Risk, { label: string; chip: string; bar: string; dot: string }> = {
  low: { label: "低", chip: "bg-success/10 text-success ring-success/30", bar: "bg-success", dot: "bg-success" },
  med: { label: "中", chip: "bg-warning/15 text-warning-foreground ring-warning/40", bar: "bg-warning", dot: "bg-warning" },
  high: { label: "高", chip: "bg-destructive/10 text-destructive ring-destructive/30", bar: "bg-destructive", dot: "bg-destructive" },
};

/* ---------- Sequence Map ---------- */
const SEQ_LEN = 60;
type Region = "focus" | "risk" | "skip" | "neutral";
const regionStyles: Record<Region, string> = {
  focus: "bg-primary text-primary-foreground",
  risk: "bg-destructive text-destructive-foreground",
  skip: "bg-muted text-muted-foreground",
  neutral: "bg-secondary text-foreground/70",
};
const seqRegions: Region[] = Array.from({ length: SEQ_LEN }, (_, i) => {
  // CDR-H1 ~ 26-32 focus, CDR-H2 ~ 50-58 risk, CDR-H3 ~ 95-105 (we map to ~ idx 40-50) focus
  if (i >= 8 && i <= 13) return "focus";
  if (i === 17 || i === 18) return "risk";
  if (i >= 24 && i <= 29) return "skip";
  if (i >= 36 && i <= 42) return "focus";
  if (i === 45 || i === 46) return "risk";
  if (i >= 52 && i <= 56) return "skip";
  return "neutral";
});

/* ---------- Mutation suggestions ---------- */
const mutations = [
  {
    site: "H98",
    current: "Y",
    replace: "F / W",
    effect: "可能增强疏水相互作用",
    risk: "med" as Risk,
    source: "序列 + 结构假设",
  },
  {
    site: "H100A",
    current: "S",
    replace: "T / N",
    effect: "可能改善局部结合",
    risk: "low" as Risk,
    source: "序列模型",
  },
  {
    site: "L32",
    current: "N",
    replace: "Y / H",
    effect: "可能改善轻链接触",
    risk: "med" as Risk,
    source: "相似先例",
  },
];

/* ---------- Reusable bits ---------- */
const SectionHeader = ({
  step,
  title,
  hint,
  icon: Icon,
}: {
  step: number;
  title: string;
  hint?: string;
  icon: typeof Layers;
}) => (
  <div className="mb-4 flex items-center gap-3">
    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
      <Icon className="h-4.5 w-4.5" strokeWidth={2.25} />
    </div>
    <div className="leading-tight">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
        模块 {step}
      </p>
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
    </div>
    {hint && <span className="ml-auto text-xs text-muted-foreground">{hint}</span>}
  </div>
);

const HeroStat = ({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof ThumbsUp;
  label: string;
  value: string;
  tone: "primary" | "info" | "danger" | "accent";
}) => {
  const tones = {
    primary: "from-primary/15 to-primary/5 text-primary border-primary/20",
    info: "from-info/15 to-info/5 text-info border-info/20",
    danger: "from-destructive/15 to-destructive/5 text-destructive border-destructive/20",
    accent: "from-accent/20 to-accent/5 text-accent-foreground border-accent/30",
  };
  return (
    <div
      className={`relative overflow-hidden rounded-xl border bg-gradient-to-br p-5 ${tones[tone]}`}
    >
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider opacity-80">
        <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
        {label}
      </div>
      <p className="mt-2 text-base font-semibold leading-snug text-foreground">{value}</p>
    </div>
  );
};

const InfoRow = ({ label, value, ok = true }: { label: string; value: string; ok?: boolean }) => (
  <div className="flex items-center justify-between border-b border-border/60 py-2.5 last:border-b-0">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="inline-flex items-center gap-1.5 font-mono-data text-sm font-medium text-foreground">
      {ok && <CheckCircle2 className="h-3.5 w-3.5 text-success" strokeWidth={2.5} />}
      {value}
    </span>
  </div>
);

const ConfidenceTag = ({ label, level }: { label: string; level: "low-med" | "med" | "low" }) => {
  const map = {
    "low-med": { txt: "低到中可信", cls: "bg-warning/15 text-warning-foreground ring-warning/40" },
    med: { txt: "中可信", cls: "bg-info/10 text-info ring-info/30" },
    low: { txt: "低可信", cls: "bg-muted text-muted-foreground ring-border" },
  };
  const m = map[level];
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-surface-sunken px-3 py-2.5">
      <span className="text-sm text-foreground">{label}</span>
      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${m.cls}`}>
        {m.txt}
      </span>
    </div>
  );
};

const RiskBlock = ({
  label,
  level,
  detail,
  pct,
}: {
  label: string;
  level: Risk;
  detail: string;
  pct: number;
}) => {
  const m = riskMeta[level];
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-card">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${m.chip}`}>
          {m.label}
        </span>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div className={`h-full ${m.bar} transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{detail}</p>
    </div>
  );
};

const NextStep = ({
  num,
  title,
  tone,
  icon: Icon,
}: {
  num: number;
  title: string;
  tone: "primary" | "warning" | "info";
  icon: typeof Sparkles;
}) => {
  const tones = {
    primary: "border-primary/30 bg-primary/5 text-primary",
    warning: "border-warning/40 bg-warning/10 text-warning-foreground",
    info: "border-info/30 bg-info/5 text-info",
  };
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-card transition-all hover:shadow-elevated">
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ${tones[tone]}`}>
        <Icon className="h-4 w-4" strokeWidth={2.5} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          建议 {num}
        </p>
        <p className="mt-0.5 text-sm font-medium text-foreground">{title}</p>
      </div>
      <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-muted-foreground" />
    </div>
  );
};

/* ---------- Page ---------- */
const CandidateDetail = () => {
  const { id = "mAb-01" } = useParams();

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

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-accent text-sm font-semibold text-accent-foreground">
            X
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-6 py-8">
        {/* BREADCRUMB */}
        <div className="mb-5 flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/candidates" className="inline-flex items-center gap-1 hover:text-foreground">
            <ChevronLeft className="h-3.5 w-3.5" />
            返回候选库
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-mono-data text-foreground">HER2-mAb-01</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>候选详情</span>
        </div>

        {/* TITLE */}
        <section className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                候选详情：<span className="font-mono-data">{id}</span>
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success ring-1 ring-inset ring-success/30">
                <CheckCircle2 className="h-3 w-3" strokeWidth={3} />
                推荐推进
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              靶点 <span className="font-mono-data font-semibold text-foreground">HER2</span> · 上次更新{" "}
              <span className="font-mono-data text-foreground">2026-04-22 09:31</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Share2 className="h-4 w-4" />
              分享
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="h-4 w-4" />
              导出报告
            </Button>
            <Button size="sm" className="gap-1.5 bg-primary hover:bg-primary/90">
              <FlaskConical className="h-4 w-4" />
              新建实验批次
            </Button>
          </div>
        </section>

        {/* HERO SUMMARY */}
        <section className="mb-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <HeroStat
            icon={ThumbsUp}
            label="综合建议"
            value="推荐推进"
            tone="primary"
          />
          <HeroStat
            icon={Compass}
            label="当前判断"
            value="适合做首轮单点突变"
            tone="info"
          />
          <HeroStat
            icon={AlertTriangle}
            label="最大风险"
            value="局部聚集风险偏高"
            tone="danger"
          />
          <HeroStat
            icon={Sparkles}
            label="最大机会"
            value="CDR-H3 仍有优化空间"
            tone="accent"
          />
        </section>

        {/* MODULE 1 + MODULE 4 row */}
        <div className="grid gap-6 lg:grid-cols-3 mb-6">
          {/* Module 1: Basic Info */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-card lg:col-span-1">
            <SectionHeader step={1} title="基础信息" icon={FileCheck2} />

            <div className="mb-5 rounded-lg bg-gradient-primary p-4 text-primary-foreground">
              <p className="text-xs font-medium uppercase tracking-wider opacity-80">抗体名称</p>
              <p className="mt-1 font-mono-data text-2xl font-semibold tracking-tight">{id}</p>
            </div>

            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              输入信息
            </p>
            <div className="mb-5">
              <InfoRow label="VH 序列" value="已上传" />
              <InfoRow label="VL 序列" value="已上传" />
              <InfoRow label="靶点序列" value="已上传" />
            </div>

            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              自动解析结果
            </p>
            <div className="space-y-2">
              {["链型完整", "编号成功", "CDR 区域已识别"].map((t) => (
                <div
                  key={t}
                  className="inline-flex w-full items-center gap-2 rounded-md bg-success/5 px-3 py-2 text-sm text-foreground ring-1 ring-inset ring-success/20"
                >
                  <CheckCircle2 className="h-4 w-4 text-success" strokeWidth={2.5} />
                  {t}
                </div>
              ))}
            </div>
          </section>

          {/* Module 2: Sequence Map */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-card lg:col-span-2">
            <SectionHeader step={2} title="序列位点分布" icon={Layers} hint="VH 链 · 共 ~120 残基（示意）" />

            {/* Legend */}
            <div className="mb-4 flex flex-wrap gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
                <span className="text-muted-foreground">建议重点关注（深色）</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-destructive" />
                <span className="text-muted-foreground">高风险位点（红色）</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-muted" />
                <span className="text-muted-foreground">不建议优先修改（灰色）</span>
              </span>
            </div>

            {/* Map */}
            <div className="rounded-lg border border-border bg-surface-sunken p-4">
              <div className="grid grid-cols-[repeat(30,minmax(0,1fr))] gap-1 sm:grid-cols-[repeat(60,minmax(0,1fr))]">
                {seqRegions.map((r, i) => (
                  <div
                    key={i}
                    title={`位点 ${i + 1}`}
                    className={`aspect-square rounded-[3px] transition-transform hover:scale-125 ${regionStyles[r]}`}
                  />
                ))}
              </div>
              <div className="mt-3 flex justify-between font-mono-data text-[10px] text-muted-foreground">
                <span>1</span>
                <span>30</span>
                <span>60</span>
                <span>90</span>
                <span>120</span>
              </div>
            </div>

            {/* CDR markers */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { l: "CDR-H1", n: "26-32", tone: "focus" },
                { l: "CDR-H2", n: "50-58", tone: "risk" },
                { l: "CDR-H3", n: "95-105", tone: "focus" },
              ].map((c) => (
                <div
                  key={c.l}
                  className="rounded-lg border border-border bg-card px-3 py-2 text-center"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {c.l}
                  </p>
                  <p className="font-mono-data text-sm font-semibold text-foreground">{c.n}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* MODULE 3: Mutation table */}
        <section className="mb-6 overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div className="border-b border-border p-6 pb-4">
            <SectionHeader step={3} title="突变建议表" icon={Atom} hint="共 3 个候选位点（示例）" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-sunken text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3">位点</th>
                  <th className="px-5 py-3">当前残基</th>
                  <th className="px-5 py-3">推荐替换</th>
                  <th className="px-5 py-3">预期作用</th>
                  <th className="px-5 py-3">风险等级</th>
                  <th className="px-5 py-3">证据来源</th>
                </tr>
              </thead>
              <tbody>
                {mutations.map((m, i) => (
                  <tr
                    key={m.site}
                    className={`border-b border-border/60 transition-colors hover:bg-surface-sunken/60 ${
                      i % 2 === 1 ? "bg-surface-sunken/30" : ""
                    }`}
                  >
                    <td className="px-5 py-4">
                      <span className="font-mono-data inline-flex items-center rounded-md bg-primary/10 px-2 py-0.5 text-sm font-semibold text-primary">
                        {m.site}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-mono-data flex h-8 w-8 items-center justify-center rounded-md bg-secondary text-base font-semibold text-foreground">
                        {m.current}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        {m.replace.split(" / ").map((r) => (
                          <span
                            key={r}
                            className="font-mono-data flex h-8 w-8 items-center justify-center rounded-md bg-accent/15 text-base font-semibold text-accent-foreground ring-1 ring-inset ring-accent/30"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-foreground">{m.effect}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${riskMeta[m.risk].chip}`}
                      >
                        {riskMeta[m.risk].label}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-muted-foreground">{m.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* MODULE 4: Structure hypothesis */}
        <section className="mb-6 rounded-2xl border border-border bg-card p-6 shadow-card">
          <SectionHeader step={4} title="结构假设" icon={Microscope} hint="抗体-靶点可能结合区域" />

          <div className="grid gap-6 lg:grid-cols-5">
            {/* Schematic */}
            <div className="relative overflow-hidden rounded-xl border border-border bg-gradient-to-br from-primary/5 via-surface-sunken to-accent/5 p-6 lg:col-span-3">
              <div className="absolute inset-0 opacity-[0.04]" style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, hsl(var(--foreground)) 1px, transparent 0)",
                backgroundSize: "16px 16px",
              }} />
              <div className="relative flex h-64 items-center justify-center gap-8">
                {/* Antibody Y shape */}
                <div className="relative">
                  <div className="absolute left-1/2 top-0 h-12 w-2 -translate-x-1/2 rotate-[25deg] rounded bg-primary" />
                  <div className="absolute left-1/2 top-0 h-12 w-2 -translate-x-1/2 -rotate-[25deg] rounded bg-primary" />
                  <div className="mt-10 h-16 w-2 rounded bg-primary" />
                  <div className="absolute -top-2 left-[-10px] h-4 w-4 rounded-full bg-accent ring-2 ring-card" />
                  <div className="absolute -top-2 right-[-10px] h-4 w-4 rounded-full bg-accent ring-2 ring-card" />
                </div>

                {/* Binding zone */}
                <div className="flex flex-col items-center">
                  <div className="rounded-full bg-warning/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-warning-foreground ring-1 ring-warning/40">
                    binding zone
                  </div>
                  <div className="mt-2 h-px w-12 bg-gradient-to-r from-transparent via-foreground/40 to-transparent" />
                </div>

                {/* Target */}
                <div className="relative">
                  <div className="h-32 w-20 rounded-2xl bg-gradient-to-b from-info/40 to-info/10 ring-1 ring-info/30" />
                  <div className="absolute left-2 top-4 h-3 w-3 rounded-full bg-destructive" />
                  <div className="absolute right-2 top-12 h-3 w-3 rounded-full bg-destructive/70" />
                </div>
              </div>

              <div className="relative mt-2 flex justify-center gap-6 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-primary" /> 抗体 mAb-01
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-info" /> 靶点 HER2
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-accent" /> 关键残基
                </span>
              </div>
            </div>

            {/* Notes + tags */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <div className="rounded-xl border border-warning/30 bg-warning/5 p-4">
                <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-warning-foreground">
                  <Info className="h-3.5 w-3.5" />
                  使用范围说明
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                  <li className="flex gap-2">
                    <span className="text-warning">•</span>当前为预测结构和推断结合模式
                  </li>
                  <li className="flex gap-2">
                    <span className="text-warning">•</span>可用于缩小实验范围
                  </li>
                  <li className="flex gap-2">
                    <span className="text-warning">•</span>不能替代真实结构验证
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <ConfidenceTag label="抗体结构预测" level="med" />
                <ConfidenceTag label="靶点结构预测" level="med" />
                <ConfidenceTag label="复合物结合假设" level="low-med" />
              </div>
            </div>
          </div>
        </section>

        {/* MODULE 5: Risk Analysis */}
        <section className="mb-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <SectionHeader step={5} title="风险分析" icon={ShieldAlert} />
            <div className="grid gap-4 md:grid-cols-3">
              <RiskBlock
                label="聚集风险"
                level="med"
                pct={55}
                detail="发现局部疏水暴露位点，建议在突变设计阶段降低疏水性。"
              />
              <RiskBlock
                label="稳定性风险"
                level="low"
                pct={22}
                detail="未见明显高危支架问题，整体折叠预测较稳定。"
              />
              <RiskBlock
                label="人源性风险"
                level="low"
                pct={18}
                detail="整体接近人源背景，免疫原性肽段命中较少。"
              />
            </div>
          </div>
        </section>

        {/* MODULE 6: Next steps */}
        <section className="mb-12 rounded-2xl border border-border bg-card p-6 shadow-card">
          <SectionHeader step={6} title="下一步建议" icon={Activity} />
          <div className="grid gap-3 md:grid-cols-3">
            <NextStep num={1} title="优先做 12 个单点突变" tone="primary" icon={Beaker} />
            <NextStep
              num={2}
              title="暂不建议直接做双突变组合"
              tone="warning"
              icon={AlertTriangle}
            />
            <NextStep
              num={3}
              title="优先用 BLI / SPR 验证 koff 是否改善"
              tone="info"
              icon={FlaskConical}
            />
          </div>
        </section>

        <footer className="border-t border-border pt-6 pb-4">
          <p className="text-center text-xs text-muted-foreground">
            AffinityLab · Antibody Affinity Maturation Platform · v2.4.1
          </p>
        </footer>
      </main>
    </div>
  );
};

export default CandidateDetail;
