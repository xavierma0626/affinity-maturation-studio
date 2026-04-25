import { useMemo, useState, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Dna,
  FileUp,
  FlaskConical,
  Layers,
  LoaderCircle,
  Save,
  Sparkles,
  Target,
  Upload,
  Waypoints,
} from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";

type SequenceFieldKey = "vh" | "vl" | "target";
type StatusTone = "success" | "warning" | "pending" | "danger";

const sampleProject = {
  projectName: "HER2-mAb-01",
  targetName: "HER2 / ERBB2",
  antibodyName: "mAb-01",
  species: "Humanized IgG1",
  notes: "首轮亲和力成熟项目，当前输入为重链、轻链和靶点序列。",
  vh: `>mAb-01_VH
EVQLVESGGGLVQPGGSLRLSCAASGFTFSSYAMSWVRQAPGKGLEWVSAISWNSGSIGYADSVKGRFTISRDNSKNTLYLQMNSLRAEDTAVYYCARGLDYWGQGTLVTVSS`,
  vl: `>mAb-01_VL
DIQMTQSPSSLSASVGDRVTITCRASQDISNYLNWYQQKPGKAPKLLIYAASNLQSGVPSRFSGSGSGTDFTLTISSLQPEDFATYYCQQYNSYPYTFGQGTKVEIK`,
  target: `>sp|P04626|ERBB2_HUMAN
MARRGSLLLLALLLPPPGAASTQVCTGTDMKLRLPASPETHLDMLRHLYQGCQVVQGNLELTYLPTNASLSFLQDIQEVQGYVLIAHNQVRQVPLQRLRIVRGTQLFEDNYALAVLDNGDPLNNTTPVTGASPGGLRELQLRSLTEILKGGVLIQRNPQLCYQDTILWKDIFHKNNQLALTLIDTNRSRACHPCSPMCKGSRCWGESHLSRCEWQGLRLTGQGLGTLTQCVNCSQFLRGQECVEECRVLQGLPREYVNARHCLPCHPECQPQNGSVTCFGPEADQCVACAHYKDPPFCVARCPSGVKPDLSYMPIWKFPDEEGACQPCPINCTHSCVDLDDKGCPAEQRASPLTSIISAVVGILLVVVLGVVFGILIKRRQQKIRKYTMRRLLQETELVEPLTPSERPRPQPESLKGMVGSPYVSRLLGICLTSTVQLVTQLMPYGCLLDHVRENRGRLGSQDLLNWCMQIAKGMSYLEDVRLVHRDLAARNVLVKSPNHVKITDFGLARLLDIDETEYHADGGKVPIKWMALESILRRRFTHQSDVWSYGVTVWELMTFGSKPYDGIPTREIPDLLEKGERLPQPPICTIDVYMIMVKCWMIDADSRPKFRELIIEFSKMARDPQRYLVIQGDERMHLPSPTDSNFYRALMDEEDMDDVVDADEYLIPQQGFFCPDAPGAGGMVHHRHRSSSTRSTAPEDETDTNQPVYMSSLSQETPESPAKS`,
};

const normalizeSequence = (value: string) =>
  value
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith(">"))
    .join("")
    .replace(/[^A-Za-z]/g, "")
    .toUpperCase();

const hasSupportedFormat = (value: string) => {
  if (!value.trim()) return false;
  return value
    .split(/\r?\n/)
    .every((line) => !line.trim() || line.trim().startsWith(">") || /^[A-Za-z*\-]+$/.test(line.trim()));
};

const inspectSequence = (value: string, field: SequenceFieldKey) => {
  const normalized = normalizeSequence(value);
  const length = normalized.length;
  const formatValid = hasSupportedFormat(value);

  if (!value.trim()) {
    return {
      normalized,
      length,
      formatValid: false,
      complete: false,
      chainDetected: false,
    };
  }

  const complete =
    field === "vh"
      ? length >= 95 && length <= 140
      : field === "vl"
        ? length >= 85 && length <= 130
        : length >= 40;

  return {
    normalized,
    length,
    formatValid,
    complete: complete && formatValid,
    chainDetected: field === "target" ? formatValid && length >= 40 : formatValid && length >= 70,
  };
};

const toneMap: Record<StatusTone, string> = {
  success: "bg-success/10 text-success ring-success/30",
  warning: "bg-warning/15 text-warning-foreground ring-warning/40",
  pending: "bg-muted text-muted-foreground ring-border",
  danger: "bg-destructive/10 text-destructive ring-destructive/30",
};

const statusMeta = (tone: StatusTone, label: string) => ({
  label,
  className: toneMap[tone],
});

const FieldHeader = ({
  label,
  field,
  description,
  value,
  onChange,
  onLoadSample,
  onClear,
  onUpload,
}: {
  label: string;
  field: SequenceFieldKey;
  description: string;
  value: string;
  onChange: (value: string) => void;
  onLoadSample: () => void;
  onClear: () => void;
  onUpload: (event: ChangeEvent<HTMLInputElement>, field: SequenceFieldKey) => void;
}) => {
  const normalizedLength = normalizeSequence(value).length;

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-foreground">{label}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
        </div>
        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-mono-data text-foreground ring-1 ring-inset ring-border">
          {normalizedLength} aa
        </span>
      </div>

      <Textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={`粘贴 ${label} FASTA 或纯序列`}
        className="mt-4 min-h-[180px] bg-surface-sunken font-mono-data text-xs leading-6"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" className="gap-1.5" onClick={onLoadSample}>
          <Sparkles className="h-4 w-4" />
          加载示例
        </Button>
        <label className="inline-flex cursor-pointer">
          <input
            type="file"
            accept=".txt,.fasta,.fa"
            className="hidden"
            onChange={(event) => onUpload(event, field)}
          />
          <span className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-3 text-sm text-foreground transition-colors hover:bg-secondary">
            <FileUp className="h-4 w-4" />
            上传文件
          </span>
        </label>
        <Button type="button" variant="ghost" size="sm" className="gap-1.5" onClick={onClear}>
          清空
        </Button>
      </div>
    </div>
  );
};

const StatusRow = ({
  label,
  status,
  detail,
}: {
  label: string;
  status: { label: string; className: string };
  detail: string;
}) => (
  <div className="rounded-xl border border-border bg-surface-sunken px-4 py-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${status.className}`}>
        {status.label}
      </span>
    </div>
    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{detail}</p>
  </div>
);

const PreviewRow = ({
  icon: Icon,
  title,
  detail,
}: {
  icon: typeof ClipboardCheck;
  title: string;
  detail: string;
}) => (
  <div className="flex items-start gap-3 rounded-xl border border-border bg-surface-sunken px-4 py-3">
    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
      <Icon className="h-4 w-4" strokeWidth={2.25} />
    </div>
    <div>
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{detail}</p>
    </div>
  </div>
);

const SequenceSetup = () => {
  const navigate = useNavigate();
  const [projectName, setProjectName] = useState(sampleProject.projectName);
  const [targetName, setTargetName] = useState(sampleProject.targetName);
  const [antibodyName, setAntibodyName] = useState(sampleProject.antibodyName);
  const [species, setSpecies] = useState(sampleProject.species);
  const [notes, setNotes] = useState(sampleProject.notes);
  const [vh, setVh] = useState(sampleProject.vh);
  const [vl, setVl] = useState(sampleProject.vl);
  const [target, setTarget] = useState(sampleProject.target);

  const vhState = useMemo(() => inspectSequence(vh, "vh"), [vh]);
  const vlState = useMemo(() => inspectSequence(vl, "vl"), [vl]);
  const targetState = useMemo(() => inspectSequence(target, "target"), [target]);

  const sequenceFormatOk = vhState.formatValid && vlState.formatValid && targetState.formatValid;
  const numberingReady = vhState.complete && vlState.complete;
  const chainRecognitionReady = vhState.chainDetected && vlState.chainDetected;
  const targetMatchReady = Boolean(targetName.trim() && targetState.complete);
  const canRun =
    Boolean(projectName.trim()) &&
    Boolean(targetName.trim()) &&
    Boolean(antibodyName.trim()) &&
    vhState.complete &&
    vlState.complete &&
    targetState.complete;

  const antibodyStructureSource = numberingReady ? "双链抗体预测结构（ABodyBuilder2 / 同类模型）" : "等待重链与轻链序列补全";
  const targetStructureSource = targetState.complete
    ? targetName.toUpperCase().includes("HER2") || targetName.toUpperCase().includes("ERBB2")
      ? "优先检索 PDB 与 AlphaFold 候选结构"
      : "优先检索 AlphaFold，同步保留预测结构兜底"
    : "等待靶点序列后生成结构候选";
  const complexStatus = canRun
    ? "尚无实验复合物结构，将生成相互作用假设用于后续分析"
    : "等待输入满足最小分析条件后生成复合物假设";

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>, field: SequenceFieldKey) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    if (field === "vh") setVh(text);
    if (field === "vl") setVl(text);
    if (field === "target") setTarget(text);

    toast({
      title: "文件已载入",
      description: `${labelMap[field]} 已从 ${file.name} 导入。`,
    });

    event.target.value = "";
  };

  const handleLoadProjectSample = () => {
    setProjectName(sampleProject.projectName);
    setTargetName(sampleProject.targetName);
    setAntibodyName(sampleProject.antibodyName);
    setSpecies(sampleProject.species);
    setNotes(sampleProject.notes);
    setVh(sampleProject.vh);
    setVl(sampleProject.vl);
    setTarget(sampleProject.target);

    toast({
      title: "已加载示例项目",
      description: "页面已填充一套可直接演示的单抗与靶点序列。",
    });
  };

  const handleSaveDraft = () => {
    toast({
      title: "草稿已保存",
      description: "当前输入已保存为项目草稿，可稍后继续完善。",
    });
  };

  const handleRunAnalysis = () => {
    toast({
      title: "分析已启动",
      description: "系统正在生成结构准备、序列编号与后续分析输入。",
    });
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <AppHeader />

      <main className="mx-auto max-w-[1400px] px-6 py-8">
        <div className="mb-5 flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-foreground">
            <ChevronLeft className="h-3.5 w-3.5" />
            返回概览
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-mono-data text-foreground">{projectName}</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>输入序列与结构解析</span>
        </div>

        <section className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs text-muted-foreground ring-1 ring-inset ring-border">
              <LoaderCircle className="h-3.5 w-3.5" />
              项目阶段：序列准备中
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              输入序列与结构解析
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground md:text-base">
              上传抗体和靶点序列，完成基础校验、CDR 编号和结构准备，作为后续亲和力成熟分析的起点。
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-1.5" onClick={handleLoadProjectSample}>
              <Sparkles className="h-4 w-4" />
              加载示例项目
            </Button>
            <Button variant="outline" className="gap-1.5" onClick={handleSaveDraft}>
              <Save className="h-4 w-4" />
              保存为草稿
            </Button>
            <Button className="gap-1.5 bg-primary hover:bg-primary/90" onClick={handleRunAnalysis} disabled={!canRun}>
              <Upload className="h-4 w-4" />
              运行分析
            </Button>
          </div>
        </section>

        <section className="mb-6 overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div className="grid grid-cols-2 divide-x divide-y divide-border md:grid-cols-5 md:divide-y-0">
            {[
              { label: "项目名称", value: projectName || "待填写", icon: FlaskConical },
              { label: "靶点", value: targetName || "待填写", icon: Target },
              { label: "抗体", value: antibodyName || "待填写", icon: Dna },
              { label: "物种", value: species || "待填写", icon: Layers },
              { label: "状态", value: canRun ? "可运行" : "待补全输入", icon: Waypoints },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3 px-5 py-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-4.5 w-4.5" strokeWidth={2.25} />
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {label}
                  </p>
                  <p className="truncate font-mono-data text-sm font-semibold text-foreground">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ClipboardCheck className="h-5 w-5" strokeWidth={2.25} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">项目基本信息</h2>
                  <p className="text-sm text-muted-foreground">用于建立分析上下文和后续报告命名。</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">项目名称</label>
                  <Input value={projectName} onChange={(event) => setProjectName(event.target.value)} className="bg-surface-sunken" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">靶点名称</label>
                  <Input value={targetName} onChange={(event) => setTargetName(event.target.value)} className="bg-surface-sunken" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">抗体名称</label>
                  <Input value={antibodyName} onChange={(event) => setAntibodyName(event.target.value)} className="bg-surface-sunken" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">物种 / 构型</label>
                  <Input value={species} onChange={(event) => setSpecies(event.target.value)} className="bg-surface-sunken" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-foreground">备注</label>
                  <Textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    className="min-h-[96px] bg-surface-sunken"
                    placeholder="记录项目背景、实验阶段或本轮分析目标"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Dna className="h-5 w-5" strokeWidth={2.25} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">输入抗体与靶点序列</h2>
                  <p className="text-sm text-muted-foreground">支持 FASTA 粘贴、纯序列输入或本地文件上传。</p>
                </div>
              </div>

              <div className="space-y-4">
                <FieldHeader
                  label="重链序列 VH"
                  field="vh"
                  description="建议提供完整可变区序列，系统将基于此完成重链编号和结构准备。"
                  value={vh}
                  onChange={setVh}
                  onLoadSample={() => setVh(sampleProject.vh)}
                  onClear={() => setVh("")}
                  onUpload={handleUpload}
                />
                <FieldHeader
                  label="轻链序列 VL"
                  field="vl"
                  description="建议提供完整可变区序列，系统将识别轻链类型并联动后续双链预测。"
                  value={vl}
                  onChange={setVl}
                  onLoadSample={() => setVl(sampleProject.vl)}
                  onClear={() => setVl("")}
                  onUpload={handleUpload}
                />
                <FieldHeader
                  label="靶点序列 Target / Antigen"
                  field="target"
                  description="可输入蛋白全长或目标结构域序列，系统会优先检索公开结构再补预测。"
                  value={target}
                  onChange={setTarget}
                  onLoadSample={() => setTarget(sampleProject.target)}
                  onClear={() => setTarget("")}
                  onUpload={handleUpload}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Sparkles className="h-5 w-5" strokeWidth={2.25} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">输入提示</h2>
                  <p className="text-sm text-muted-foreground">这一页用于准备分析，不会直接宣称真实复合物结构。</p>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {[
                  "请优先上传完整 VH / VL 可变区序列，避免仅提供局部片段。",
                  "靶点可输入全长蛋白或目标结构域；如有 UniProt / PDB 信息，可在备注中补充。",
                  "当前系统会生成预测结构与相互作用假设，而不是实验确认的复合物结论。",
                ].map((item) => (
                  <div key={item} className="rounded-xl border border-border bg-surface-sunken p-4 text-sm leading-relaxed text-muted-foreground">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ClipboardCheck className="h-5 w-5" strokeWidth={2.25} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">基础校验与编号结果</h2>
                  <p className="text-sm text-muted-foreground">实时检查当前输入是否满足最小分析条件。</p>
                </div>
              </div>

              <div className="space-y-3">
                <StatusRow
                  label="VH 完整性"
                  status={
                    vhState.complete
                      ? statusMeta("success", "通过")
                      : vh.trim()
                        ? statusMeta("warning", "需补全")
                        : statusMeta("pending", "待输入")
                  }
                  detail={
                    vh.trim()
                      ? `当前识别长度 ${vhState.length} aa，建议重链可变区长度约 95-140 aa。`
                      : "尚未输入重链序列。"
                  }
                />
                <StatusRow
                  label="VL 完整性"
                  status={
                    vlState.complete
                      ? statusMeta("success", "通过")
                      : vl.trim()
                        ? statusMeta("warning", "需补全")
                        : statusMeta("pending", "待输入")
                  }
                  detail={
                    vl.trim()
                      ? `当前识别长度 ${vlState.length} aa，建议轻链可变区长度约 85-130 aa。`
                      : "尚未输入轻链序列。"
                  }
                />
                <StatusRow
                  label="序列格式"
                  status={
                    sequenceFormatOk
                      ? statusMeta("success", "通过")
                      : vh.trim() || vl.trim() || target.trim()
                        ? statusMeta("warning", "待修正")
                        : statusMeta("pending", "待输入")
                  }
                  detail="支持 FASTA 与纯序列格式；标题行请以 > 开头，序列行仅保留氨基酸字母。"
                />
                <StatusRow
                  label="CDR 编号"
                  status={numberingReady ? statusMeta("success", "已完成") : statusMeta("pending", "待处理")}
                  detail="重链与轻链满足长度要求后，系统会自动完成 CDR 切分与编号。"
                />
                <StatusRow
                  label="链类型识别"
                  status={chainRecognitionReady ? statusMeta("success", "已完成") : statusMeta("pending", "待处理")}
                  detail="当前仅对抗体序列进行链识别，靶点序列将进入注释与结构检索流程。"
                />
                <StatusRow
                  label="靶点注释匹配"
                  status={
                    targetMatchReady
                      ? statusMeta("success", "已完成")
                      : target.trim()
                        ? statusMeta("warning", "待确认")
                        : statusMeta("pending", "待输入")
                  }
                  detail="已输入靶点名称与有效序列后，系统会尝试关联公开数据库与结构记录。"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Layers className="h-5 w-5" strokeWidth={2.25} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">结构来源与分析准备</h2>
                  <p className="text-sm text-muted-foreground">用于说明后续页面展示的是结构假设，而不是实验真值。</p>
                </div>
              </div>

              <div className="space-y-3">
                <StatusRow
                  label="抗体结构来源"
                  status={numberingReady ? statusMeta("success", "预测结构") : statusMeta("pending", "待准备")}
                  detail={antibodyStructureSource}
                />
                <StatusRow
                  label="靶点结构来源"
                  status={targetState.complete ? statusMeta("success", "结构候选已准备") : statusMeta("pending", "待准备")}
                  detail={targetStructureSource}
                />
                <StatusRow
                  label="复合物状态"
                  status={canRun ? statusMeta("warning", "尚无实验结构") : statusMeta("pending", "待满足条件")}
                  detail={complexStatus}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Waypoints className="h-5 w-5" strokeWidth={2.25} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">系统将生成的内容</h2>
                  <p className="text-sm text-muted-foreground">分析完成后，这些结果会成为后续页面的输入基线。</p>
                </div>
              </div>

              <div className="space-y-3">
                <PreviewRow
                  icon={ClipboardCheck}
                  title="序列编号与 CDR 区域"
                  detail="标准化重链与轻链编号，并输出可用于后续分析的关键位点。"
                />
                <PreviewRow
                  icon={Layers}
                  title="单体结构预测"
                  detail="为抗体与靶点准备可视化所需的单体结构候选。"
                />
                <PreviewRow
                  icon={Target}
                  title="潜在结合区域假设"
                  detail="生成用于排序和解释的相互作用假设，供后续候选详情页使用。"
                />
                <PreviewRow
                  icon={Dna}
                  title="开发性风险初筛"
                  detail="在序列层面识别聚集、稳定性和人源性方面的初始风险。"
                />
                <PreviewRow
                  icon={FlaskConical}
                  title="初始突变候选集合"
                  detail="为下一步突变设计页准备起始位点与推荐替换方向。"
                />
              </div>
            </div>
          </aside>
        </section>

        <section className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">下一步</p>
              <p className="mt-1 text-sm text-muted-foreground">
                输入满足最小条件后，系统会跳转到项目看板，继续展示风险、机会和突变设计建议。
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" className="gap-1.5">
                <Link to="/">
                  <ChevronLeft className="h-4 w-4" />
                  返回概览
                </Link>
              </Button>
              <Button className="gap-1.5 bg-primary hover:bg-primary/90" onClick={handleRunAnalysis} disabled={!canRun}>
                <Upload className="h-4 w-4" />
                运行分析
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

const labelMap: Record<SequenceFieldKey, string> = {
  vh: "重链序列 VH",
  vl: "轻链序列 VL",
  target: "靶点序列",
};

export default SequenceSetup;
