import { Link } from "react-router-dom";
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FlaskConical,
  Target,
  TrendingUp,
  Layers,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import AppHeader from "@/components/AppHeader";

const Reports = () => {
  return (
    <div className="min-h-screen bg-gradient-subtle">
      <AppHeader current="报告" />

      <main className="mx-auto max-w-[1400px] px-6 py-8">
        <div className="mb-5 flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-foreground">
            <ChevronLeft className="h-3.5 w-3.5" />
            返回概览
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-mono-data text-foreground">HER2-mAb-01</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>报告</span>
        </div>

        <section className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              项目报告
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              汇总候选筛选、突变设计与实验回填结果，用于评审与导出。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" className="gap-1.5 bg-primary hover:bg-primary/90">
              <Download className="h-4 w-4" />
              导出 PDF
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5">
              <FileSpreadsheet className="h-4 w-4" />
              导出 Excel
            </Button>
          </div>
        </section>

        <section className="mb-6 grid gap-4 md:grid-cols-3">
          {[
            { icon: Target, title: "候选摘要", value: "18", note: "5 个高优先级候选" },
            { icon: TrendingUp, title: "预测命中率", value: "58%", note: "本轮实验与预测方向一致" },
            { icon: FlaskConical, title: "下一轮建议", value: "H98", note: "围绕 H98 组合探索" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-xl border border-border bg-card p-5 shadow-card">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Icon className="h-4 w-4 text-primary" strokeWidth={2.5} />
                  {item.title}
                </div>
                <p className="mt-3 font-mono-data text-3xl font-semibold tracking-tight text-foreground">
                  {item.value}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{item.note}</p>
              </div>
            );
          })}
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
              <FileText className="h-4 w-4" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">报告包含内容</h2>
              <p className="text-xs text-muted-foreground">当前版本已整理以下模块</p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {[
              "候选抗体列表与优先级",
              "候选详情与位点解释",
              "突变设计方案与变体表",
              "实验结果回填与命中率反馈",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 rounded-lg border border-border bg-surface-sunken px-3 py-3 text-sm text-foreground">
                <CheckCircle2 className="h-4 w-4 text-success" strokeWidth={2.5} />
                {item}
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/candidates">查看候选库</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/mutation-design">查看突变设计</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/results">查看实验结果</Link>
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Reports;
