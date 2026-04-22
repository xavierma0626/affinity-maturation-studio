import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Dna,
  ChevronLeft,
  ChevronRight,
  Upload,
  PenLine,
  Link2,
  FileSpreadsheet,
  Target,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Beaker,
  Activity,
} from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Button } from "@/components/ui/button";

type Conclusion = "better" | "slight" | "recheck" | "worse";
type LevelTag = "高" | "中" | "低" | "-";

interface Result {
  name: string;
  assay: "SPR" | "BLI" | "ELISA";
  kon: string;
  koff: string;
  kd: string;
  expression: LevelTag;
  stability: LevelTag;
  conclusion: Conclusion;
}

const data: Result[] = [
  {
    name: "mAb-01-V01",
    assay: "SPR",
    kon: "1.2E5",
    koff: "2.1E-4",
    kd: "1.8 nM",
    expression: "高",
    stability: "中",
    conclusion: "better",
  },
  {
    name: "mAb-01-V02",
    assay: "BLI",
    kon: "9.5E4",
    koff: "4.8E-4",
    kd: "5.0 nM",
    expression: "高",
    stability: "高",
    conclusion: "slight",
  },
  {
    name: "mAb-01-V03",
    assay: "ELISA",
    kon: "-",
    koff: "-",
    kd: "-",
    expression: "中",
    stability: "中",
    conclusion: "recheck",
  },
];

const assayChip: Record<Result["assay"], string> = {
  SPR: "bg-primary/10 text-primary ring-primary/30",
  BLI: "bg-info/10 text-info ring-info/30",
  ELISA: "bg-accent/15 text-accent-foreground ring-accent/30",
};

const levelChip = (l: LevelTag) => {
  if (l === "高") return "bg-success/10 text-success ring-success/30";
  if (l === "中") return "bg-warning/15 text-warning-foreground ring-warning/40";
  if (l === "低") return "bg-destructive/10 text-destructive ring-destructive/30";
  return "bg-muted text-muted-foreground/60 ring-border";
};

const conclusionMeta: Record<Conclusion, { label: string; cls: string; icon: typeof CheckCircle2 }> = {
  better: {
    label: "优于母本",
    cls: "bg-success/10 text-success ring-success/30",
    icon: TrendingUp,
  },
  slight: {
    label: "轻微改善",
    cls: "bg-info/10 text-info ring-info/30",
    icon: ArrowRight,
  },
  recheck: {
    label: "待复验",
    cls: "bg-warning/15 text-warning-foreground ring-warning/40",
    icon: AlertCircle,
  },
  worse: {
    label: "差于母本",
    cls: "bg-destructive/10 text-destructive ring-destructive/30",
    icon: AlertCircle,
  },
};

const UploadCard = ({
  icon: Icon,
  title,
  desc,
  primary,
  active,
  onClick,
}: {
  icon: typeof Upload;
  title: string;
  desc: string;
  primary?: boolean;
  active?: boolean;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className={`group relative flex flex-1 flex-col items-start gap-3 rounded-xl border-2 p-5 text-left transition-all ${
      active
        ? "border-primary bg-primary/5 shadow-glow"
        : primary
          ? "border-dashed border-primary/40 bg-primary/[0.03] hover:border-primary hover:bg-primary/5"
          : "border-dashed border-border bg-card hover:border-primary/40"
    }`}
  >
    <div
      className={`flex h-10 w-10 items-center justify-center rounded-lg ${
        primary || active ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
      }`}
    >
      <Icon className="h-5 w-5" strokeWidth={2.25} />
    </div>
    <div className="leading-tight">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-xs text-muted-foreground">{desc}</p>
    </div>
    {primary && !active && (
      <span className="absolute right-3 top-3 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
        推荐
      </span>
    )}
  </button>
);

const FeedbackStat = ({
  icon: Icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: typeof Target;
  label: string;
  value: string;
  detail: string;
  tone: "primary" | "accent" | "info";
}) => {
  const t = {
    primary: { bg: "from-primary to-primary-glow", text: "text-primary-foreground" },
    accent: { bg: "from-accent to-accent/70", text: "text-accent-foreground" },
    info: { bg: "from-info to-info/70", text: "text-info-foreground" },
  }[tone];
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className={`flex items-center gap-2 bg-gradient-to-r ${t.bg} px-5 py-3 ${t.text}`}>
        <Icon className="h-4 w-4" strokeWidth={2.5} />
        <p className="text-xs font-semibold uppercase tracking-wider">{label}</p>
      </div>
      <div className="p-5">
        <p className="font-mono-data text-3xl font-semibold tracking-tight text-foreground">
          {value}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
};

const Results = () => {
  const [uploadMode, setUploadMode] = useState<"file" | "manual" | "batch">("file");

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
              { n: "实验计划", to: "/results" },
              { n: "报告", to: "#" },
            ].map((item) => (
              <Link
                key={item.n}
                to={item.to}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  item.n === "实验计划"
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
          <Link to="/" className="inline-flex items-center gap-1 hover:text-foreground">
            <ChevronLeft className="h-3.5 w-3.5" />
            返回概览
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-mono-data text-foreground">HER2-mAb-01</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>实验结果回填</span>
        </div>

        {/* TITLE */}
        <section className="mb-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                实验结果回填
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                上传实验结果后，系统会自动对比预测与真实结果，并更新下一轮建议。
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-inset ring-border">
              <Clock className="h-3.5 w-3.5" />
              当前批次 <span className="font-mono-data text-foreground">EXP-2026-04-A</span>
            </div>
          </div>
        </section>

        {/* UPLOAD ZONE */}
        <section className="mb-8 rounded-2xl border border-border bg-card p-6 shadow-card">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Upload className="h-4 w-4" strokeWidth={2.5} />
            </div>
            <div className="leading-tight">
              <h2 className="text-base font-semibold text-foreground">导入实验数据</h2>
              <p className="text-xs text-muted-foreground">支持三种方式，任选其一</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <UploadCard
              icon={FileSpreadsheet}
              title="上传 CSV / Excel"
              desc="拖拽或点击上传，自动识别字段映射"
              primary
              active={uploadMode === "file"}
              onClick={() => setUploadMode("file")}
            />
            <UploadCard
              icon={PenLine}
              title="手动录入"
              desc="逐行填写少量数据，适合补录"
              active={uploadMode === "manual"}
              onClick={() => setUploadMode("manual")}
            />
            <UploadCard
              icon={Link2}
              title="关联实验批次"
              desc="从已有实验批次自动同步结果"
              active={uploadMode === "batch"}
              onClick={() => setUploadMode("batch")}
            />
          </div>

          {uploadMode === "file" && (
            <div className="mt-4 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-primary/30 bg-primary/[0.02] py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Upload className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <p className="text-sm font-medium text-foreground">
                将 .csv / .xlsx 文件拖到此处
              </p>
              <p className="text-xs text-muted-foreground">或</p>
              <Button size="sm" className="bg-primary hover:bg-primary/90">
                选择文件
              </Button>
              <p className="mt-2 text-[11px] text-muted-foreground">
                单文件最大 20MB · 推荐使用 <span className="font-mono-data">实验模板.xlsx</span>
              </p>
            </div>
          )}
        </section>

        {/* RESULTS TABLE */}
        <section className="mb-8 overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Beaker className="h-4 w-4" strokeWidth={2.5} />
              </div>
              <div className="leading-tight">
                <h2 className="text-base font-semibold text-foreground">已回填结果</h2>
                <p className="text-xs text-muted-foreground">
                  共 <span className="font-mono-data font-semibold text-foreground">{data.length}</span> 条 · 上次同步{" "}
                  <span className="font-mono-data text-foreground">2026-04-22 09:31</span>
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="gap-1.5">
              <PenLine className="h-3.5 w-3.5" />
              添加一行
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] border-collapse">
              <thead>
                <tr className="border-b border-border bg-surface-sunken text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3">变体名</th>
                  <th className="px-5 py-3">实验类型</th>
                  <th className="px-5 py-3 text-right">k_on (M⁻¹s⁻¹)</th>
                  <th className="px-5 py-3 text-right">k_off (s⁻¹)</th>
                  <th className="px-5 py-3 text-right">K_D</th>
                  <th className="px-5 py-3">表达量</th>
                  <th className="px-5 py-3">稳定性</th>
                  <th className="px-5 py-3">结果结论</th>
                </tr>
              </thead>
              <tbody>
                {data.map((r, i) => {
                  const c = conclusionMeta[r.conclusion];
                  const CIcon = c.icon;
                  return (
                    <tr
                      key={r.name}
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
                            {r.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ring-1 ring-inset ${assayChip[r.assay]}`}
                        >
                          {r.assay}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <span
                          className={`font-mono-data text-sm tabular-nums ${
                            r.kon === "-" ? "text-muted-foreground/50" : "text-foreground"
                          }`}
                        >
                          {r.kon}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <span
                          className={`font-mono-data text-sm tabular-nums ${
                            r.koff === "-" ? "text-muted-foreground/50" : "text-foreground"
                          }`}
                        >
                          {r.koff}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <span
                          className={`font-mono-data text-sm font-semibold tabular-nums ${
                            r.kd === "-" ? "text-muted-foreground/50" : "text-foreground"
                          }`}
                        >
                          {r.kd}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${levelChip(r.expression)}`}
                        >
                          {r.expression}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${levelChip(r.stability)}`}
                        >
                          {r.stability}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${c.cls}`}
                        >
                          <CIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
                          {c.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-border bg-surface-sunken px-5 py-3 text-xs text-muted-foreground">
            说明：<span className="font-mono-data">"-"</span> 表示该项实验未提供数值结果；ELISA 通常不报告动力学常数。
          </div>
        </section>

        {/* SYSTEM FEEDBACK */}
        <section className="mb-12">
          <div className="mb-4 flex items-baseline justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-accent/15 text-accent-foreground">
                <Sparkles className="h-4 w-4" strokeWidth={2.5} />
              </div>
              <div className="leading-tight">
                <h2 className="text-base font-semibold text-foreground">系统自动反馈</h2>
                <p className="text-xs text-muted-foreground">
                  基于本批次 {data.length} 条实验数据生成
                </p>
              </div>
            </div>
            <span className="text-xs text-muted-foreground">
              更新于 <span className="font-mono-data text-foreground">2026-04-22 09:42</span>
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <FeedbackStat
              icon={Target}
              label="预测命中率"
              value="58%"
              detail="本轮 12 个变体中，7 个的实测结果与预测方向一致。"
              tone="primary"
            />
            <FeedbackStat
              icon={TrendingUp}
              label="表现最佳位点"
              value="H98"
              detail="该位点变体 V01 测得 KD 1.8 nM，相对母本提升约 4 倍。"
              tone="info"
            />
            <FeedbackStat
              icon={Sparkles}
              label="建议下一轮"
              value="围绕 H98"
              detail="建议在 H98 周围扩展组合突变扫描，并补做 SPR 验证。"
              tone="accent"
            />
          </div>

          {/* CTA strip */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5 px-6 py-4">
            <div className="flex items-center gap-3">
              <Activity className="h-5 w-5 text-primary" strokeWidth={2.5} />
              <p className="text-sm text-foreground">
                根据本轮回填结果，已生成第二轮突变设计建议草稿。
              </p>
            </div>
            <Button asChild size="sm" className="gap-1.5 bg-primary hover:bg-primary/90">
              <Link to="/mutation-design">
                查看下一轮设计
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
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

export default Results;
