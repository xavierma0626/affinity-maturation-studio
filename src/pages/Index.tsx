import { Link } from "react-router-dom";
import {
  Upload,
  ListChecks,
  FileDown,
  TrendingUp,
  ShieldAlert,
  Microscope,
  Target,
  CheckCircle2,
  AlertTriangle,
  FlaskConical,
  Layers,
  Activity,
  Clock,
  ChevronRight,
  Dna,
  Beaker,
  Atom,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import AppHeader from "@/components/AppHeader";

type Level = "high" | "medium" | "low";

const levelStyles: Record<Level, { label: string; chip: string; bar: string; ring: string }> = {
  high: {
    label: "高",
    chip: "bg-success/10 text-success ring-1 ring-inset ring-success/30",
    bar: "bg-success",
    ring: "ring-success/40",
  },
  medium: {
    label: "中",
    chip: "bg-warning/15 text-warning-foreground ring-1 ring-inset ring-warning/40",
    bar: "bg-warning",
    ring: "ring-warning/40",
  },
  low: {
    label: "低",
    chip: "bg-muted text-muted-foreground ring-1 ring-inset ring-border",
    bar: "bg-muted-foreground",
    ring: "ring-border",
  },
};

const SummaryCard = ({
  icon: Icon,
  label,
  level,
  judgement,
  fillPct,
}: {
  icon: typeof TrendingUp;
  label: string;
  level: Level;
  judgement: string;
  fillPct: number;
}) => {
  const s = levelStyles[level];
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 shadow-card transition-all hover:shadow-elevated">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary">
            <Icon className="h-5 w-5" strokeWidth={2} />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {label}
            </p>
          </div>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${s.chip}`}>
          {s.label}
        </span>
      </div>

      <div className="mt-5 flex items-baseline gap-2">
        <span className="font-mono-data text-4xl font-semibold tracking-tight text-foreground">
          {s.label}
        </span>
        <span className="text-xs text-muted-foreground">level</span>
      </div>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={`h-full ${s.bar} transition-all duration-700`}
          style={{ width: `${fillPct}%` }}
        />
      </div>

      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        <span className="font-medium text-foreground">系统判断：</span>
        {judgement}
      </p>
    </div>
  );
};

const ConclusionCard = ({
  icon: Icon,
  tag,
  tagTone,
  title,
  body,
}: {
  icon: typeof CheckCircle2;
  tag: string;
  tagTone: "primary" | "success" | "warning" | "info";
  title: string;
  body: string;
}) => {
  const tones = {
    primary: "bg-primary/10 text-primary ring-primary/20",
    success: "bg-success/10 text-success ring-success/20",
    warning: "bg-warning/15 text-warning-foreground ring-warning/30",
    info: "bg-info/10 text-info ring-info/20",
  };
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-card transition-all hover:border-primary/30 hover:shadow-elevated">
      <div className="flex items-center justify-between">
        <span
          className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${tones[tagTone]}`}
        >
          <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
          {tag}
        </span>
      </div>
      <h3 className="mt-3 text-base font-semibold leading-snug text-foreground">{title}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
    </div>
  );
};

const StatRow = ({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: number | string;
  tone?: "default" | "high" | "med" | "low";
}) => {
  const dot = {
    default: "bg-muted-foreground",
    high: "bg-destructive",
    med: "bg-warning",
    low: "bg-success",
  }[tone];
  return (
    <div className="flex items-center justify-between border-b border-border/60 py-2.5 last:border-b-0">
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${dot}`} />
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <span className="font-mono-data text-base font-semibold tabular-nums text-foreground">
        {value}
      </span>
    </div>
  );
};

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* ============ TOP NAV BAR ============ */}
      <header className="sticky top-0 z-30 border-b border-border bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary text-primary-foreground shadow-glow">
              <Dna className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div className="leading-tight">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                AffinityLab
              </p>
              <p className="text-sm font-semibold text-foreground">Antibody Maturation Suite</p>
            </div>
          </div>

          <nav className="hidden items-center gap-1 md:flex">
            {["概览", "候选库", "突变设计", "实验计划", "报告"].map((n, i) => (
              <button
                key={n}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  i === 0
                    ? "bg-secondary font-medium text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                }`}
              >
                {n}
              </button>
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

      <main className="mx-auto max-w-[1400px] px-6 py-8">
        {/* ============ TITLE ============ */}
        <section className="mb-8">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>项目</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-mono-data text-foreground">HER2-mAb-01</span>
            <ChevronRight className="h-3.5 w-3.5" />
            <span>亲和力成熟</span>
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
            单抗亲和力成熟
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
            输入抗体序列和靶点序列，生成突变建议、风险评估和实验优先级。
          </p>
        </section>

        {/* ============ PROJECT META BAR ============ */}
        <section className="mb-8 overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div className="grid grid-cols-2 divide-x divide-y divide-border md:grid-cols-5 md:divide-y-0">
            {[
              { k: "项目", v: "HER2-mAb-01", icon: Beaker },
              { k: "靶点", v: "HER2", icon: Target },
              { k: "抗体", v: "mAb-01", icon: Microscope },
              { k: "更新时间", v: "2026-04-22", icon: Clock },
              { k: "负责人", v: "XXX", icon: Activity },
            ].map(({ k, v, icon: Icon }) => (
              <div key={k} className="flex items-center gap-3 px-5 py-4">
                <Icon className="h-4 w-4 shrink-0 text-primary" strokeWidth={2} />
                <div className="min-w-0 leading-tight">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {k}
                  </p>
                  <p className="font-mono-data text-sm font-semibold text-foreground">{v}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface-sunken px-5 py-3">
            <p className="text-xs text-muted-foreground">
              本项目最近一次结构预测于 <span className="font-mono-data text-foreground">2026-04-22 09:14</span> 完成
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" className="gap-1.5 bg-primary hover:bg-primary/90">
                <Link to="/results">
                  <Upload className="h-4 w-4" />
                  上传新序列
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="gap-1.5">
                <Link to="/candidates">
                  <ListChecks className="h-4 w-4" />
                  查看候选列表
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline" className="gap-1.5">
                <Link to="/mutation-design">
                  <Atom className="h-4 w-4" />
                  突变设计
                </Link>
              </Button>
              <Button size="sm" variant="ghost" className="gap-1.5 text-foreground hover:bg-secondary">
                <FileDown className="h-4 w-4" />
                导出项目报告
              </Button>
            </div>
          </div>
        </section>

        {/* ============ ROW 1: SUMMARY CARDS ============ */}
        <section className="mb-6">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              评估摘要 · Overall Assessment
            </h2>
            <span className="text-xs text-muted-foreground">3 个核心指标</span>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <SummaryCard
              icon={TrendingUp}
              label="亲和力提升潜力"
              level="high"
              fillPct={82}
              judgement="当前抗体仍有明显优化空间"
            />
            <SummaryCard
              icon={ShieldAlert}
              label="可开发性风险"
              level="medium"
              fillPct={55}
              judgement="存在少量聚集和稳定性风险"
            />
            <SummaryCard
              icon={Microscope}
              label="证据可信度"
              level="medium"
              fillPct={58}
              judgement="当前结论主要基于序列和预测结构"
            />
          </div>
        </section>

        {/* ============ ROW 2: KEY CONCLUSIONS ============ */}
        <section className="mb-6">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              本轮重点结论 · Key Recommendations
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <ConclusionCard
              icon={Target}
              tag="本轮建议"
              tagTone="primary"
              title="优先优化 CDR-H3 和 CDR-L1"
              body="两个互补决定区域显示出最高的亲和力提升潜力。"
            />
            <ConclusionCard
              icon={CheckCircle2}
              tag="建议保留"
              tagTone="success"
              title="6 个推荐突变位点"
              body="预测可显著提高结合亲和力，且风险可控。"
            />
            <ConclusionCard
              icon={AlertTriangle}
              tag="建议谨慎"
              tagTone="warning"
              title="2 个高风险位点暂不建议修改"
              body="可能影响骨架稳定性或引入免疫原性风险。"
            />
            <ConclusionCard
              icon={FlaskConical}
              tag="建议补实验"
              tagTone="info"
              title="优先补 BLI / SPR"
              body="通过生物层干涉或表面等离子共振验证真实亲和力变化。"
            />
          </div>
        </section>

        {/* ============ QUICK NAV ============ */}
        <section className="mb-6">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              工作流快捷入口 · Quick Access
            </h2>
            <span className="text-xs text-muted-foreground">点击进入对应工作台</span>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                to: "/candidates",
                title: "候选库",
                desc: "浏览所有候选抗体，按优先级筛选并进入详情",
                icon: ListChecks,
                tone: "primary" as const,
                meta: "18 个候选 · 5 高优先级",
              },
              {
                to: "/mutation-design",
                title: "突变设计",
                desc: "配置参数生成 12 / 24 / 48 个变体方案",
                icon: Atom,
                tone: "accent" as const,
                meta: "3 个推荐方案待选",
              },
              {
                to: "/results",
                title: "实验结果回填",
                desc: "上传 SPR / BLI / ELISA 数据，自动比对预测",
                icon: FlaskConical,
                tone: "info" as const,
                meta: "本轮命中率 58%",
              },
            ].map((item) => {
              const Icon = item.icon;
              const tones = {
                primary: { icon: "bg-primary text-primary-foreground", hover: "hover:border-primary/40" },
                accent: { icon: "bg-accent text-accent-foreground", hover: "hover:border-accent/40" },
                info: { icon: "bg-info text-info-foreground", hover: "hover:border-info/40" },
              };
              const t = tones[item.tone];
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`group relative flex flex-col gap-3 overflow-hidden rounded-xl border border-border bg-card p-5 shadow-card transition-all hover:shadow-elevated ${t.hover}`}
                >
                  <div className="flex items-start justify-between">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${t.icon}`}>
                      <Icon className="h-5 w-5" strokeWidth={2.25} />
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground transition-all group-hover:translate-x-1 group-hover:text-foreground" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                  <p className="font-mono-data text-[11px] uppercase tracking-wider text-muted-foreground">
                    {item.meta}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ============ ROW 3: MODULES ============ */}
        <section className="mb-12">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              详细模块 · Detail Modules
            </h2>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {/* Candidate Summary */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-card">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Layers className="h-4 w-4" strokeWidth={2.5} />
                  </div>
                  <h3 className="text-base font-semibold text-foreground">候选摘要</h3>
                </div>
                <button className="text-xs font-medium text-primary hover:underline">
                  查看全部 →
                </button>
              </div>

              <div className="mb-4 rounded-lg bg-gradient-primary p-4 text-primary-foreground">
                <p className="text-xs font-medium uppercase tracking-wider opacity-80">
                  当前候选数
                </p>
                <p className="mt-1 font-mono-data text-3xl font-semibold tabular-nums">18</p>
              </div>

              <div className="space-y-0">
                <StatRow label="高优先级" value={5} tone="high" />
                <StatRow label="中优先级" value={8} tone="med" />
                <StatRow label="低优先级" value={5} tone="low" />
              </div>
            </div>

            {/* Risk Summary */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-card">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-destructive/10 text-destructive">
                    <ShieldAlert className="h-4 w-4" strokeWidth={2.5} />
                  </div>
                  <h3 className="text-base font-semibold text-foreground">风险摘要</h3>
                </div>
                <button className="text-xs font-medium text-primary hover:underline">
                  查看全部 →
                </button>
              </div>

              <div className="mb-4 rounded-lg border border-destructive/20 bg-destructive/5 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-destructive">
                      关注项总数
                    </p>
                    <p className="mt-1 font-mono-data text-3xl font-semibold tabular-nums text-foreground">
                      7
                    </p>
                  </div>
                  <AlertTriangle className="h-10 w-10 text-destructive/40" strokeWidth={1.5} />
                </div>
              </div>

              <div className="space-y-0">
                <StatRow label="高聚集风险" value={2} tone="high" />
                <StatRow label="高免疫风险" value={1} tone="high" />
                <StatRow label="高不确定性" value={4} tone="med" />
              </div>
            </div>

            {/* Recent Operations */}
            <div className="rounded-xl border border-border bg-card p-6 shadow-card">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-accent/15 text-accent">
                    <Activity className="h-4 w-4" strokeWidth={2.5} />
                  </div>
                  <h3 className="text-base font-semibold text-foreground">最近操作</h3>
                </div>
                <span className="text-xs text-muted-foreground">今日</span>
              </div>

              <ol className="relative space-y-4 border-l border-dashed border-border pl-6">
                {[
                  { t: "已完成序列标准化", time: "09:02", done: true },
                  { t: "已生成结构预测", time: "09:14", done: true },
                  { t: "已输出首轮突变建议", time: "09:31", done: true },
                ].map((item, idx) => (
                  <li key={idx} className="relative">
                    <span className="absolute -left-[27px] top-1 flex h-4 w-4 items-center justify-center rounded-full bg-success text-success-foreground ring-4 ring-card">
                      <CheckCircle2 className="h-3 w-3" strokeWidth={3} />
                    </span>
                    <p className="text-sm font-medium text-foreground">{item.t}</p>
                    <p className="font-mono-data text-xs text-muted-foreground">
                      2026-04-22 · {item.time}
                    </p>
                  </li>
                ))}
              </ol>

              <button className="mt-5 w-full rounded-md border border-dashed border-border py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary">
                + 查看完整操作历史
              </button>
            </div>
          </div>
        </section>

        {/* footer */}
        <footer className="border-t border-border pt-6 pb-4">
          <p className="text-center text-xs text-muted-foreground">
            AffinityLab · Antibody Affinity Maturation Platform · v2.4.1
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Index;
