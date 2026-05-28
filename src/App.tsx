/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import {
  UploadSection
} from "./components/UploadSection";
import {
  PrintPDFLayout
} from "./components/PrintPDFLayout";
import {
  MistakeDetailModal
} from "./components/MistakeDetailModal";
import {
  IncorrectQuestion,
  OCRResult,
  SimilarQuestion
} from "./types";
import {
  Printer,
  Trash2,
  Plus,
  Sparkles,
  RefreshCw,
  FileText,
  Camera,
  Check,
  CheckSquare,
  Square,
  Settings,
  Layers,
  PlusCircle,
  Eye,
  BookOpen,
  Search,
  BookMarked,
  Sliders,
  Sparkle,
  BookmarkPlus,
  ArrowRight,
  ChevronRight,
  Info,
  RotateCcw
} from "lucide-react";

// Mock template samples for a cold-start state to guide the user quickly
const SEED_QUESTIONS: IncorrectQuestion[] = [
  {
    id: "seed-1",
    originalText: "已知一元二次方程 x² - 2x + m = 0 有两个不相等的虚数根，求实数 m 的取值范围。",
    originalOptions: [],
    originalAnswer: "m > 1",
    userAnswer: "m < 1（因为把判别式大于零记错了，并且忘了实数根与虚数根的差异）",
    knowledgePoint: "一元二次方程根的判别式",
    subject: "数学",
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    similarQuestions: [
      {
        id: "sim-seed-1a",
        text: "若关于 x 的方程 x² - (k + 2)x + 2k = 0 有两个不相等的实数根，求 k 的取值范围。",
        options: [],
        answer: "k ≠ 2 的所有实数",
        explanation: "【核心解析】方程的判别式为 Δ = [-(k+2)]² - 4(1)(2k) = k² + 4k + 4 - 8k = k² - 4k + 4 = (k-2)²。要使方程有两个不相等的实数根，必须 Δ > 0 即 (k-2)² > 0，所以 k ≠ 2。\n【易错防坑指南】许多同学看到判别式是完全平方式后，默认由于完全平方式是非负数就必然大于零，从而忽略了等于零的边缘情况（当 k=2 时判别式为 0，此时方程有两个相等的实数根，不符合题意题干中的‘不相等’概念）。"
      },
      {
        id: "sim-seed-1b",
        text: "已知关于 x 的二次方程 mx² + 4x - 2 = 0 有实数根，求实数 m 的取值范围。",
        options: [],
        answer: "m ≥ -2 且 m ≠ 0",
        explanation: "【核心解析】注意题目中提到了是'二次方程'，所以必须先讨论 m ≠ 0。然后当 m ≠ 0 时要使方程有实数根，判别式 Δ = 16 - 4m(-2) = 16 + 8m ≥ 0 ，解得 m ≥ -2。\n【易错防坑指南】此题是一道非常经典的陷阱题。同学们极易忘记讨论二次项系数为零的情况。在此题中，由于题干中明确规定了是‘二次方程’，所以二次项系数 m 绝对不能等于 0。"
      },
      {
        id: "sim-seed-1c",
        text: "如果关于 x 的方程 x² + px + q = 0 没有实数根，那么 p 与 q 应满足什么关系式？",
        options: [
          "A. p² - 4q > 0",
          "B. p² - 4q = 0",
          "C. p² - 4q < 0",
          "D. p² + 4q < 0"
        ],
        answer: "C. p² - 4q < 0",
        explanation: "【核心解析】根据一元二次方程根的判别式，方程没有实数根意味着有共轭虚数根，此状态对应的判别式条件是 Δ < 0。即 p² - 4(1)(q) < 0，整理得出 p² - 4q < 0。\n【易错防坑指南】分清‘实数根’和‘虚根（无实根）’的区别。当没有实数根时，判别式必须严格小于零。千万不要顺手写成了小于等于零。"
      }
    ]
  },
  {
    id: "seed-2",
    originalText: "I have seen the film three times. (改为现在完成时的否定句并改成一般疑问句)",
    originalOptions: [],
    originalAnswer: "否定句: I haven't seen the film three times. \n一般疑问句: Have you seen the film three times?",
    userAnswer: "I don't have seen... / Do you have seen...",
    knowledgePoint: "现在完成时态",
    subject: "英语",
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    similarQuestions: [
      {
        id: "sim-seed-2a",
        text: "He has gone to London. (写出其现在完成时的一般疑问句，并指出其与 He has been to London 的区别。)",
        options: [],
        answer: "一般疑问句：Has he gone to London?\n区别：has gone to 侧重已经去了未归；has been to 侧重曾经去过现在已经回来了。",
        explanation: "【核心解析】助动词 has/have 直接提前。have/has gone to 意为‘去了某地且人未归’，have/has been to 意为‘去过某地，现已回到原地’。\n【易错防坑指南】本考点最大易混淆点在于 travel 场景下的 has gone/been。若人在眼前，不应说 She has gone to Paris，因为人已归，须用 has been to。"
      },
      {
        id: "sim-seed-2b",
        text: "They have learned 2,000 English words since they ______ (come) to this school.",
        options: [
          "A. came",
          "B. have come",
          "C. had come",
          "D. come"
        ],
        answer: "A. came",
        explanation: "【核心解析】在 since 引导的时间状语从句中，主句如果是现在完成时（have learned），若从句表示动作起点，其谓语动词应该用一般过去时。所以用 came。\n【易错防坑指南】常考公式‘主句现在完成时 + since + 从句一般过去时’。学生常习惯主从保持一致而误选 B 项（现在完成时）。"
      },
      {
        id: "sim-seed-2c",
        text: "下面哪个时间标志词「不能」直接连用在现在完成时的肯定句（延续性动词除外）中？",
        options: [
          "A. already",
          "B. just",
          "C. yet",
          "D. yesterday"
        ],
        answer: "D. yesterday",
        explanation: "【核心解析】yesterday 等代表特定过去确定时间的状语，通常只能与一般过去时连用，不能与表示关联现在的现在完成时（has/have done）直接连用。\n【易错防坑指南】混淆过去时和完成时，易受‘都是过去时间做的事’误导导致常犯在 have did 句式中放置 ago, last year, in 2024 等明确过去时间的低级语法错误。"
      }
    ]
  }
];

export default function App() {
  // Navigation: "ocr" for Upload & Analyze, "history" for Book manager
  const [currentTab, setCurrentTab] = useState<"ocr" | "history">("ocr");

  // User Mistake Book State loading with seeding fallback
  const [historyQuestions, setHistoryQuestions] = useState<IncorrectQuestion[]>(() => {
    const local = localStorage.getItem("aistudio_mistake_book");
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        return SEED_QUESTIONS;
      }
    }
    return SEED_QUESTIONS;
  });

  // Keep state persistent
  useEffect(() => {
    localStorage.setItem("aistudio_mistake_book", JSON.stringify(historyQuestions));
  }, [historyQuestions]);

  // Current selected image base64 cache
  const [ocrImageStr, setOcrImageStr] = useState<string | null>(null);

  // Loading States
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  // Intermediate editable OCR result form state
  const [editingOcrResult, setEditingOcrResult] = useState<OCRResult | null>(null);

  // Generate similar questions loading
  const [isGeneratingSimilar, setIsGeneratingSimilar] = useState(false);
  const [similarQuestionsResult, setSimilarQuestionsResult] = useState<SimilarQuestion[]>([]);

  // Filtering + Selector Tools for History Section
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("全部");
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<string>>(new Set());

  // Inspect detail item modal state
  const [activeDetailItem, setActiveDetailItem] = useState<IncorrectQuestion | null>(null);

  // PDF Layout configurations state
  const [pdfConfig, setPdfConfig] = useState({
    paperTitle: "错题针对训练反馈强化巩固试卷",
    studentNameHeader: true,
    showOriginal: true,
    showSimilar: true,
    solutionPosition: "end" as "immediate" | "end" | "hidden",
    spacingLines: 3, // lines for handwrite
  });
  const [isPreviewingPdf, setIsPreviewingPdf] = useState(false);

  // OCR Recognition Process
  const handleOcrImageSelected = async (base64Data: string) => {
    setOcrImageStr(base64Data);
    setIsOcrLoading(true);
    setApiError("");
    setEditingOcrResult(null);
    setSimilarQuestionsResult([]);

    try {
      const response = await fetch("/api/ocr", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ image: base64Data }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "错题识别请求出错，请检查服务端配置");
      }

      const parsed: OCRResult = await response.json();
      setEditingOcrResult(parsed);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "未能连接到识别算法服务。请在右上角重试。");
    } finally {
      setIsOcrLoading(false);
    }
  };

  // Skip image upload and start dry-typing OCR form directly (useful for text-only mistakes)
  const handleStartWithManualInput = () => {
    setOcrImageStr(null);
    setApiError("");
    setSimilarQuestionsResult([]);
    setEditingOcrResult({
      text: "请在此输入您记错的原题目字句...",
      options: [],
      standardAnswer: "",
      userAnswer: "",
      knowledgePoint: "如「凸透镜成像规律」",
      subject: "物理"
    });
  };

  // Helper inside OCR result to add options
  const handleAddOption = () => {
    if (!editingOcrResult) return;
    const currentOptions = editingOcrResult.options || [];
    const alphabet = ["A", "B", "C", "D", "E", "F", "G"];
    const prefix = alphabet[Math.min(currentOptions.length, alphabet.length - 1)];
    setEditingOcrResult({
      ...editingOcrResult,
      options: [...currentOptions, `${prefix}. `],
    });
  };

  // Helper inside OCR result to delete option
  const handleRemoveOption = (index: number) => {
    if (!editingOcrResult) return;
    const currentOptions = [...(editingOcrResult.options || [])];
    currentOptions.splice(index, 1);
    setEditingOcrResult({
      ...editingOcrResult,
      options: currentOptions,
    });
  };

  const handleUpdateOptionText = (index: number, val: string) => {
    if (!editingOcrResult) return;
    const currentOptions = [...(editingOcrResult.options || [])];
    currentOptions[index] = val;
    setEditingOcrResult({
      ...editingOcrResult,
      options: currentOptions,
    });
  };

  // Step 2 Generate 3 Similar Questions (举一反三)
  const handleGenerateSimilarQuestions = async () => {
    if (!editingOcrResult) return;
    setIsGeneratingSimilar(true);
    setApiError("");
    try {
      const response = await fetch("/api/generate-similar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          originalText: editingOcrResult.text,
          knowledgePoint: editingOcrResult.knowledgePoint,
          subject: editingOcrResult.subject,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "请求生成变式题服务出错");
      }

      const result = await response.json();
      if (!result.similarQuestions || result.similarQuestions.length === 0) {
        throw new Error("未能生成相应题材的变式练习。请修改知识点名称或修改原题目后再试。");
      }

      // Populate unique IDs for them
      const items: SimilarQuestion[] = result.similarQuestions.map((q: any, i: number) => ({
        id: `sim-${Date.now()}-${i}`,
        text: q.text,
        options: q.options || [],
        answer: q.answer,
        explanation: q.explanation,
      }));

      setSimilarQuestionsResult(items);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "获取大模型相似题目出错。请点击按钮重试。");
    } finally {
      setIsGeneratingSimilar(false);
    }
  };

  // Save full set into history list
  const handleSaveToHistoryList = () => {
    if (!editingOcrResult || similarQuestionsResult.length === 0) return;

    const newItem: IncorrectQuestion = {
      id: `mistake-${Date.now()}`,
      originalText: editingOcrResult.text,
      originalOptions: editingOcrResult.options,
      originalAnswer: editingOcrResult.standardAnswer,
      userAnswer: editingOcrResult.userAnswer,
      knowledgePoint: editingOcrResult.knowledgePoint,
      subject: editingOcrResult.subject,
      imageUrl: ocrImageStr || undefined, // Store visual snapshot if available
      createdAt: new Date().toISOString(),
      similarQuestions: similarQuestionsResult,
    };

    setHistoryQuestions((prev) => [newItem, ...prev]);

    // Cleanup page state and forward to list tab
    setOcrImageStr(null);
    setEditingOcrResult(null);
    setSimilarQuestionsResult([]);
    setCurrentTab("history");
  };

  // Delete mistake record from list
  const handleDeleteMistake = (id: string) => {
    if (confirm("确定要彻底删除该错题记录及其所有举一反三的题目吗？")) {
      setHistoryQuestions((prev) => prev.filter((item) => item.id !== id));
      setSelectedQuestionIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  // Toggle single item checked box
  const handleToggleSelectItem = (id: string) => {
    setSelectedQuestionIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Subject categories list (dynamically generated from saved items)
  const availableSubjects = ["全部", ...Array.from(new Set(historyQuestions.map((q) => q.subject)))];

  // Filtering processed list
  const filteredHistory = historyQuestions.filter((q) => {
    const matchesSearch =
      q.originalText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.knowledgePoint.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.subject.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSubject = selectedSubject === "全部" || q.subject === selectedSubject;

    return matchesSearch && matchesSubject;
  });

  const handleToggleSelectAllFiltered = () => {
    const allCurrentlySelected = filteredHistory.every((item) => selectedQuestionIds.has(item.id));
    setSelectedQuestionIds((prev) => {
      const next = new Set(prev);
      filteredHistory.forEach((item) => {
        if (allCurrentlySelected) {
          next.delete(item.id);
        } else {
          next.add(item.id);
        }
      });
      return next;
    });
  };

  // Trigger Native browser Print Dialog
  const handleExecutePrint = () => {
    setTimeout(() => {
      window.print();
    }, 100);
  };

  // Launch quick single print view
  const handlePrintSingleQuestion = (question: IncorrectQuestion) => {
    // Select index
    setSelectedQuestionIds(new Set([question.id]));
    setPdfConfig((prev) => ({
      ...prev,
      paperTitle: `《${question.knowledgePoint}》针对性强化提分训练纸`,
    }));
    setIsPreviewingPdf(true);
  };

  // Close preview layout
  const handleClosePdfPreview = () => {
    setIsPreviewingPdf(false);
  };

  // Sync update inside Modal (re-generation / custom edited questions save)
  const handleUpdateItemInHistory = (updated: IncorrectQuestion) => {
    setHistoryQuestions((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    setActiveDetailItem(updated);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* 1. Normal Layout Frame */}
      <div id="root-app-layout" className="flex flex-col flex-grow no-print">
        {/* Navigation Top Header */}
        <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40 shadow-xs">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 text-white p-2 rounded-xl shadow-md shadow-blue-500/10">
                <Printer className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-slate-900 text-base md:text-lg tracking-tight">
                  错题举一反三打印机
                </h1>
                <p className="text-[10px] text-slate-400 font-mono hidden sm:block">
                  智能核心知识点提取 & PDF一键排版打印
                </p>
              </div>
            </div>

            {/* Custom Interactive Tab Bar */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/50">
              <button
                onClick={() => setCurrentTab("ocr")}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition ${
                  currentTab === "ocr"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>拍照识别录题</span>
              </button>
              <button
                onClick={() => setCurrentTab("history")}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition relative ${
                  currentTab === "history"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <BookMarked className="w-3.5 h-3.5" />
                <span>我的错题本</span>
                {historyQuestions.length > 0 && (
                  <span className="absolute -top-1.5 -right-1 bg-rose-500 text-white font-bold text-[8px] px-1.5 py-0.5 rounded-full scale-90 border border-white">
                    {historyQuestions.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Global Error Banner */}
        {apiError && (
          <div className="bg-rose-50 border-b border-rose-100 px-4 py-3 text-xs text-rose-600 text-center flex items-center justify-center gap-2 font-medium">
            <Info className="w-4 h-4 shrink-0" />
            <span>提醒：{apiError}</span>
            <button
              onClick={() => setApiError("")}
              className="underline text-slate-400 hover:text-slate-600 ml-4 font-normal"
            >
              忽略提示
            </button>
          </div>
        )}

        {/* Main Interface Router View Container */}
        <main className="max-w-6xl mx-auto px-4 py-8 flex-grow w-full">
          {currentTab === "ocr" ? (
            /* TAB A: OCR + GENERATION AREA */
            <div className="space-y-6">
              {/* Jumbotron Intro Header card */}
              <div className="bg-gradient-to-tr from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-lg">
                <div className="relative z-10 max-w-2xl space-y-2">
                  <span className="inline-flex items-center gap-1 bg-blue-500/35 text-blue-200 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md border border-blue-400/20">
                    <Sparkles className="w-3 h-3 text-amber-300 fill-amber-300" /> AI 老师全程护航
                  </span>
                  <h2 className="text-xl md:text-2xl font-bold tracking-tight">
                    拍照智能扫一扫，同类题型一秒变式
                  </h2>
                  <p className="text-xs md:text-sm text-slate-300/90 leading-relaxed pt-1">
                    系统将提取照片中的题干文字。基于精炼的学科知识考点（如“一元二次方程判别式”），自动为你定制 3 道由浅入深的相似举一反三变式训练题，深度分析高出错陷阱。
                  </p>
                </div>
                {/* Background decorative circles */}
                <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-blue-600/10 blur-xl"></div>
                <div className="absolute right-1/4 -top-8 w-32 h-32 rounded-full bg-indigo-500/10 blur-xl"></div>
              </div>

              {/* Upload stage OR Results editable wrapper */}
              {!editingOcrResult && !isOcrLoading && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Left Column: Image Uploader Container */}
                  <div className="md:col-span-8 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-5">
                      <h3 className="font-bold text-slate-800 text-sm">选择错题照片来源</h3>
                      <button
                        onClick={handleStartWithManualInput}
                        className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 transition"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>手动打字录入</span>
                      </button>
                    </div>
                    <UploadSection onImageSelected={handleOcrImageSelected} />
                  </div>

                  {/* Right Column: Tips & How it works list */}
                  <div className="md:col-span-4 space-y-4">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                      <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-slate-400">
                        核心工作流程
                      </h4>
                      <div className="space-y-4">
                        <div className="flex gap-3">
                          <span className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0">
                            1
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-slate-800">拍照或上传</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              上传草稿本或作业本里的真实错题照片。
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <span className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0">
                            2
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-slate-800">核对、填充错题</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              确认 OCR 技术翻译出的原文，对偏差字词自由改动。
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <span className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0">
                            3
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-slate-800">智能举一反三</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              大模型将瞬间构思 3 套难度相当的专属习题与易错陷阱。
                            </p>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <span className="w-6 h-6 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0">
                            4
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-slate-800">批量一键排版打印</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              存入本地题库随时生成干净精美的 PDF 假期试卷课后强化。
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 border border-slate-800 space-y-2">
                      <p className="text-xs font-bold text-amber-400 flex items-center gap-1">
                        <Sparkle className="w-3.5 h-3.5 fill-amber-400" />
                        <span>免驱动、纯净排版印刷</span>
                      </p>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        无需任何实体打印机厂商专用App，生成的排版利用系统级打印框架直接导出标准的 A4 PDF 文件。
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Loader during OCR processing */}
              {isOcrLoading && (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs flex flex-col items-center justify-center min-h-[350px] gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                    <Camera className="w-6 h-6 text-blue-600 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <div className="space-y-1.5 max-w-sm">
                    <h3 className="font-semibold text-slate-800 text-base">正在用 OCR 极速提纯题目中...</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      大语言模型已感知您的错题照片文件。正在剥离噪点与草稿墨迹，智能抽取学科领域、核心高频考点和具体题。
                    </p>
                  </div>
                </div>
              )}

              {/* TAB A Step B: Form editing and result showcase */}
              {editingOcrResult && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  {/* Left Column (8/12) - Review/Refine fields */}
                  <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                      {/* header badge */}
                      <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                            步骤 1
                          </span>
                          <h3 className="font-bold text-slate-800 text-sm">核验原错题信息（允许手动微调）</h3>
                        </div>
                        {ocrImageStr && (
                          <button
                            onClick={() => {
                              if (confirm("重新拍照会清空当前识别数据，确定吗？")) {
                                setEditingOcrResult(null);
                                setOcrImageStr(null);
                              }
                            }}
                            className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1 transition"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>重选照片</span>
                          </button>
                        )}
                      </div>

                      {/* form inputs */}
                      <div className="p-5 space-y-4">
                        {/* Subject & Knowledge-Point Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-semibold text-slate-500 block mb-1">
                              所属学科分类 <span className="text-rose-500">*</span>
                            </label>
                            <select
                              value={editingOcrResult.subject}
                              onChange={(e) =>
                                setEditingOcrResult({ ...editingOcrResult, subject: e.target.value })
                              }
                              className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition bg-white"
                            >
                              <option value="数学">数学</option>
                              <option value="英语">英语</option>
                              <option value="语文">语文</option>
                              <option value="物理">物理</option>
                              <option value="化学">化学</option>
                              <option value="生物">生物</option>
                              <option value="地理">地理</option>
                              <option value="历史">历史</option>
                              <option value="政治">政治</option>
                              <option value="科学">科学 (多合一)</option>
                              <option value="通用">其他通用</option>
                            </select>
                          </div>

                          <div>
                            <label className="text-xs font-semibold text-slate-500 block mb-1">
                              核心课标考点 / 知识点名称 <span className="text-rose-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={editingOcrResult.knowledgePoint}
                              onChange={(e) =>
                                setEditingOcrResult({
                                  ...editingOcrResult,
                                  knowledgePoint: e.target.value,
                                })
                              }
                              placeholder="例如：一元二次方程根的判别式"
                              className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
                            />
                            <p className="text-[10px] text-slate-400 mt-1">
                              * 大模型命题时将严格参照此知识点。修改此项可直接改变生成题目的大方向。
                            </p>
                          </div>
                        </div>

                        {/* Text area for question */}
                        <div>
                          <label className="text-xs font-semibold text-slate-500 block mb-1">
                            原错题主体文本内容 <span className="text-rose-500">*</span>
                          </label>
                          <textarea
                            rows={4}
                            value={editingOcrResult.text}
                            onChange={(e) =>
                              setEditingOcrResult({ ...editingOcrResult, text: e.target.value })
                            }
                            className="w-full text-xs rounded-lg border border-slate-200 p-3 h-28 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition font-mono leading-relaxed resize-y"
                            placeholder="请输入完整的原错题文本..."
                          />
                        </div>

                        {/* Options Section inside OCR (conditional) */}
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-semibold text-slate-500">
                              选择题选项（若不是选择题，请留空）
                            </span>
                            <button
                              type="button"
                              onClick={handleAddOption}
                              className="text-[10px] text-blue-600 hover:text-blue-700 font-bold flex items-center gap-0.5"
                            >
                              <Plus className="w-3 h-3" />
                              <span>添加选项栏</span>
                            </button>
                          </div>

                          {editingOcrResult.options && editingOcrResult.options.length > 0 ? (
                            <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                              {editingOcrResult.options.map((opt, oIdx) => (
                                <div key={oIdx} className="flex gap-2 items-center">
                                  <input
                                    type="text"
                                    value={opt}
                                    onChange={(e) => handleUpdateOptionText(oIdx, e.target.value)}
                                    placeholder="选项内容 (例如：A. 选项A)"
                                    className="flex-grow text-xs rounded-lg border border-slate-200 p-2 bg-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveOption(oIdx)}
                                    className="text-rose-500 hover:text-rose-700 p-1.5"
                                    title="删除此选项"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-[11px] text-slate-400 bg-slate-50 border border-slate-100/60 p-2 text-center rounded-lg">
                              主观题/填空题（暂无ABCD选项列表）。
                            </p>
                          )}
                        </div>

                        {/* Previous answers */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-semibold text-slate-500 block mb-1">
                              我的原错答案 (选填)
                            </label>
                            <input
                              type="text"
                              value={editingOcrResult.userAnswer || ""}
                              onChange={(e) =>
                                setEditingOcrResult({
                                  ...editingOcrResult,
                                  userAnswer: e.target.value,
                                })
                              }
                              placeholder="可填写你记在试卷上的错误答卷"
                              className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-blue-500 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-semibold text-slate-500 block mb-1">
                              标准答案 / 正确答案 (选填)
                            </label>
                            <input
                              type="text"
                              value={editingOcrResult.standardAnswer || ""}
                              onChange={(e) =>
                                setEditingOcrResult({
                                  ...editingOcrResult,
                                  standardAnswer: e.target.value,
                                })
                              }
                              placeholder="该错题的正确参考答案"
                              className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-blue-500"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Action buttons inside editing panel */}
                      <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
                        <button
                          onClick={handleGenerateSimilarQuestions}
                          disabled={isGeneratingSimilar}
                          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/10 cursor-pointer"
                        >
                          {isGeneratingSimilar ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              <span>AI 正在研判并智能拟题中...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5 text-amber-200 fill-amber-200" />
                              <span>一键生成 3 道举一反三变式题</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Step 2 Resulting generated question box (Render when complete) */}
                    {similarQuestionsResult.length > 0 && !isGeneratingSimilar && (
                      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 bg-emerald-50/40 flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded">
                              步骤 2
                            </span>
                            <h3 className="font-bold text-slate-800 text-sm">
                              已就绪的举一反三训练题 (3道相似变式)
                            </h3>
                          </div>
                          <span className="text-emerald-600 text-xs font-semibold flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> 生成成功
                          </span>
                        </div>

                        {/* Map & display 3 generated child question items */}
                        <div className="p-5 divide-y divide-slate-100">
                          {similarQuestionsResult.map((sim, index) => {
                            return (
                              <div key={sim.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                                <div className="flex items-center gap-2">
                                  <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-bold text-xs">
                                    变式 ({index + 1})
                                  </span>
                                </div>

                                <p className="text-xs text-slate-800 font-serif leading-relaxed font-medium whitespace-pre-wrap">
                                  {sim.text}
                                </p>

                                {sim.options && sim.options.length > 0 && (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 pt-2 text-xs text-slate-600">
                                    {sim.options.map((opt, sIdx) => (
                                      <div key={sIdx} className="bg-slate-50/50 p-1.5 rounded pl-3">
                                        {opt}
                                      </div>
                                    ))}
                                  </div>
                                )}

                                <div className="mt-2 bg-amber-50/50 rounded-lg p-3 border border-amber-100/60 text-xs">
                                  <div className="font-bold text-emerald-800">【正确答案】{sim.answer}</div>
                                  <div className="text-stone-600 transition leading-relaxed mt-1 text-[11px] whitespace-pre-wrap">
                                    {sim.explanation}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                          <p className="text-[11px] text-slate-400">
                            满意了？点击右侧“存入错题本”即可，后续可在「我的错题本」页选择多道批量并打印。
                          </p>
                          <button
                            onClick={handleSaveToHistoryList}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 px-6 rounded-xl transition flex items-center gap-1 cursor-pointer shadow-sm shadow-emerald-500/15"
                          >
                            <BookmarkPlus className="w-4 h-4" />
                            <span>存入历史错题本</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Step 2 AI generating placeholder */}
                    {isGeneratingSimilar && (
                      <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs flex flex-col items-center justify-center min-h-[300px] gap-3">
                        <div className="relative">
                          <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin"></div>
                          <Sparkles className="w-5 h-5 text-emerald-500 absolute inset-0 m-auto animate-pulse" />
                        </div>
                        <h4 className="font-semibold text-slate-700 text-xs mt-2">
                          大模型正在研讨《{editingOcrResult.knowledgePoint}》考点变向思维...
                        </h4>
                        <p className="text-[11px] text-slate-400 max-w-sm leading-relaxed mx-auto">
                          我们正在根据您调整的错题原文本和学科，命题 3 道相似、有梯度但不偏门的新题，并重笔写下易混解析。
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Right Column (4/12) - Original snapshot preview inside form view */}
                  <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                    <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-slate-400">
                      上传的错题原片
                    </h4>
                    {ocrImageStr ? (
                      <div className="bg-slate-100 rounded-xl p-2 border border-slate-200 flex items-center justify-center overflow-hidden min-h-[140px]">
                        <img
                          src={ocrImageStr}
                          alt="Loaded Question Visual"
                          className="max-h-60 w-auto object-contain rounded"
                        />
                      </div>
                    ) : (
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-6 text-center text-slate-400 text-xs">
                        由于采用纯文字手动录入，暂无原始底底图。
                      </div>
                    )}

                    <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100/50 text-slate-600 text-xs leading-relaxed space-y-1">
                      <p className="font-semibold text-blue-900 flex items-center gap-1">
                        <Info className="w-3.5 h-3.5" /> 为什么知识点名称至关重要？
                      </p>
                      <p className="text-[11px] text-slate-600">
                        大模型会以此词汇在整个国家的教材和大纲中检索同类考核方式。例如：填写“三角函数诱导公式”会比仅仅填写“数学”产出更贴切的变式。
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* TAB B: LOCAL HISTORY DATABASE & PDF PRINTER CONTROLLER */
            <div className="space-y-6">
              {/* Header statistics toolbar */}
              <div className="bg-white p-4 md:p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600 hidden sm:block">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-800 text-sm md:text-base">
                      本地错题中心（库中已存有 {historyQuestions.length} 道错题）
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      您可以单选或多选（可勾选“全选”键），再点击右上角“排版打印”来自定义出卷方案。
                    </p>
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap md:flex-nowrap">
                  {/* Select All Toggle Button */}
                  <button
                    onClick={handleToggleSelectAllFiltered}
                    disabled={filteredHistory.length === 0}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs tracking-tight transition flex items-center gap-1 disabled:opacity-50"
                  >
                    <CheckSquare className="w-3.5 h-3.5 text-slate-500" />
                    <span>
                      {filteredHistory.every((item) => selectedQuestionIds.has(item.id)) && filteredHistory.length > 0
                        ? "取消全选"
                        : "全选结果"}
                    </span>
                  </button>

                  {/* Print custom checked booklet */}
                  <button
                    onClick={() => {
                      if (selectedQuestionIds.size === 0) {
                        alert("请在下方列表中勾选几道要错题，再点击排版打印。");
                        return;
                      }
                      setIsPreviewingPdf(true);
                    }}
                    className="px-4.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs shadow-md shadow-blue-500/10 tracking-tight transition flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>
                      排版打印已选 ({selectedQuestionIds.size} 题)
                    </span>
                  </button>
                </div>
              </div>

              {/* Filters list for Search  */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white p-3 rounded-xl border border-slate-200/60 shadow-xs">
                {/* Search Bar */}
                <div className="sm:col-span-8 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="输入错题字句、核心知识考点、学科关键字搜索..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 text-xs transition"
                  />
                </div>

                {/* Subject filter selectors */}
                <div className="sm:col-span-4 flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 font-semibold shrink-0">
                    学科:
                  </span>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-200 p-1.5 bg-white outline-none focus:border-blue-500"
                  >
                    {availableSubjects.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub === "全部" ? "全部学科" : sub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Empty Status Placeholder Container */}
              {filteredHistory.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-12 text-center flex flex-col items-center justify-center min-h-[300px] gap-3">
                  <div className="p-3 bg-slate-50 text-slate-400 rounded-full">
                    <FileText className="w-10 h-10" />
                  </div>
                  <div className="max-w-md mx-auto space-y-1">
                    <h4 className="font-semibold text-slate-800 text-sm">暂无匹配的错题记录</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {searchQuery || selectedSubject !== "全部"
                        ? "没有检索到符合过滤条件的错题。请重置搜索词或更换学科分类。"
                        : "您的错题本目前空空如也。点击顶部导航「拍照识别录题」开始进行拍照上传生成举一反三吧！"}
                    </p>
                  </div>
                  {(searchQuery || selectedSubject !== "全部") && (
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedSubject("全部");
                      }}
                      className="mt-2 text-xs text-blue-600 hover:underline font-semibold"
                    >
                      清空搜寻过滤器
                    </button>
                  )}
                </div>
              ) : (
                /* Grid cards content list */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredHistory.map((item) => {
                    const isChecked = selectedQuestionIds.has(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`bg-white rounded-xl border transition shadow-xs overflow-hidden flex flex-col justify-between ${
                          isChecked
                            ? "border-blue-500 ring-1 ring-blue-500/30"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        {/* Upper Content */}
                        <div className="p-5 space-y-3">
                          {/* Subject and select checkbox */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-md border border-blue-100">
                                {item.subject}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {new Date(item.createdAt).toLocaleDateString()}
                              </span>
                            </div>

                            {/* Checkbox selector */}
                            <button
                              onClick={() => handleToggleSelectItem(item.id)}
                              className="text-slate-400 hover:text-blue-600 p-1 transition"
                            >
                              {isChecked ? (
                                <CheckSquare className="w-5 h-5 text-blue-600 shrink-0" />
                              ) : (
                                <Square className="w-5 h-5 shrink-0 text-slate-300" />
                              )}
                            </button>
                          </div>

                          {/* Knowledge point heading */}
                          <h4 className="font-bold text-slate-800 text-sm tracking-tight line-clamp-1">
                            {item.knowledgePoint}
                          </h4>

                          {/* Question snippet */}
                          <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-3 font-serif min-h-[50px] whitespace-pre-wrap">
                            {item.originalText}
                          </p>

                          {/* Answers indicator badges */}
                          <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                            {item.userAnswer && (
                              <span className="text-[10px] text-orange-700 bg-orange-50 px-2 py-0.5 rounded">
                                已记原错: {item.userAnswer.length > 8 ? `${item.userAnswer.slice(0, 8)}...` : item.userAnswer}
                              </span>
                            )}
                            <span className="text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-medium">
                              变式题数: 3 题
                            </span>
                          </div>
                        </div>

                        {/* Lower Action buttons footer */}
                        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center gap-2">
                          <button
                            onClick={() => handleDeleteMistake(item.id)}
                            className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition"
                            title="从本地题集中永久移除"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          <div className="flex gap-1.5 shrink-0">
                            <button
                              onClick={() => handlePrintSingleQuestion(item)}
                              className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-[11px] font-semibold transition flex items-center gap-1"
                            >
                              <Printer className="w-3 h-3" />
                              <span>单独打印</span>
                            </button>
                            <button
                              onClick={() => setActiveDetailItem(item)}
                              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-semibold transition flex items-center gap-1.5 shadow-sm shadow-blue-500/5 cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              <span>详情 / 重新出题</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>

        {/* Dynamic Static Footer */}
        <footer className="bg-white border-t border-slate-100 py-6 text-center text-xs text-slate-400 space-y-1">
          <p>错题举一反三打印机 · 基于大语言模型驱动提供卓越题案排版</p>
          <p>© 智能全科通用试题服务部 · 安全保存在本浏览器本地存储 (LocalStorage)</p>
        </footer>
      </div>

      {/* 2. Interactive Print Preview Block Dashboard (Visible when isPreviewingPdf is true) */}
      {isPreviewingPdf && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex z-50 overflow-hidden no-print">
          {/* Config sidebar panel (400px width) */}
          <div className="w-full md:w-96 bg-white border-r border-slate-200 shadow-2xl flex flex-col justify-between h-full z-50">
            {/* Header controls count */}
            <div className="p-5 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-800 text-sm">试卷排版配置控制台</h3>
                <button
                  onClick={handleClosePdfPreview}
                  className="text-xs text-blue-600 hover:underline font-semibold"
                >
                  关闭返回
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                已选中 {selectedQuestionIds.size} 道错题及其关联的 {selectedQuestionIds.size * 3} 道变式题。
              </p>
            </div>

            {/* Middle Config Inputs form scrolling */}
            <div className="p-5 overflow-y-auto space-y-4 flex-grow text-xs text-slate-700">
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  试卷主标题名称
                </label>
                <input
                  type="text"
                  value={pdfConfig.paperTitle}
                  onChange={(e) => setPdfConfig({ ...pdfConfig, paperTitle: e.target.value })}
                  placeholder="请输入您的试卷标题"
                  className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* Student info box toggle */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">
                    显示学生姓名学号考头横幅
                  </span>
                  <input
                    type="checkbox"
                    checked={pdfConfig.studentNameHeader}
                    onChange={(e) =>
                      setPdfConfig({ ...pdfConfig, studentNameHeader: e.target.checked })
                    }
                    className="w-4 h-4 text-blue-600"
                  />
                </div>
              </div>

              {/* Question Selection Checkboxes */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
                <h4 className="font-semibold text-slate-800 border-b border-slate-200 pb-1.5 mb-1.5">
                  内容勾选
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span>打印原错题题干</span>
                    <input
                      type="checkbox"
                      checked={pdfConfig.showOriginal}
                      onChange={(e) =>
                        setPdfConfig({ ...pdfConfig, showOriginal: e.target.checked })
                      }
                      className="w-4 h-4 text-blue-600"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="font-medium text-emerald-800">
                      打印大模型相似举一反三变式 (3题)
                    </span>
                    <input
                      type="checkbox"
                      checked={pdfConfig.showSimilar}
                      onChange={(e) =>
                        setPdfConfig({ ...pdfConfig, showSimilar: e.target.checked })
                      }
                      className="w-4 h-4 text-blue-600"
                    />
                  </div>
                </div>
              </div>

              {/* Solutions print styles picker */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                <h4 className="font-semibold text-slate-800 border-b border-slate-200 pb-1.5">
                  标准答案与易错剖析放置地点
                </h4>
                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="solutionPost"
                      checked={pdfConfig.solutionPosition === "immediate"}
                      onChange={() => setPdfConfig({ ...pdfConfig, solutionPosition: "immediate" })}
                      className="w-3.5 h-3.5 text-blue-600"
                    />
                    <span>紧随该题正下方 (方便即时核对批阅)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="solutionPost"
                      checked={pdfConfig.solutionPosition === "end"}
                      onChange={() => setPdfConfig({ ...pdfConfig, solutionPosition: "end" })}
                      className="w-3.5 h-3.5 text-blue-600"
                    />
                    <span>集中排版在试卷最末尾 (推荐，适合二次模拟摸底)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="solutionPost"
                      checked={pdfConfig.solutionPosition === "hidden"}
                      onChange={() => setPdfConfig({ ...pdfConfig, solutionPosition: "hidden" })}
                      className="w-3.5 h-3.5 text-blue-600"
                    />
                    <span>完全不输出答案 (仅作习题试卷分发)</span>
                  </label>
                </div>
              </div>

              {/* Handwrite lines setup */}
              {pdfConfig.solutionPosition !== "immediate" && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-slate-800">
                      答题预留空白横线
                    </h4>
                    <span className="text-blue-600 font-bold bg-white px-2 py-0.5 rounded border border-slate-200">
                      {pdfConfig.spacingLines} 行
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={pdfConfig.spacingLines}
                    onChange={(e) =>
                      setPdfConfig({ ...pdfConfig, spacingLines: parseInt(e.target.value) })
                    }
                    className="w-full accent-blue-600 cursor-ew-resize mt-1"
                  />
                  <p className="text-[10px] text-slate-400">
                    在每道题目下方绘制一定数量的虚线，便于孩子在纸面上书写具体解题流程。
                  </p>
                </div>
              )}
            </div>

            {/* Bottom print call button */}
            <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-2">
              <button
                onClick={handleExecutePrint}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 cursor-pointer"
              >
                <Printer className="w-4 h-4 animate-bounce" />
                <span>立即调起浏览器系统打印/生成PDF</span>
              </button>
              <div className="text-center text-[10px] text-slate-400">
                支持连接任意型号普通打印机，或在系统弹窗中直接“另存为 PDF”文件。
              </div>
            </div>
          </div>

          {/* Right Live Layout Preview sandbox viewport */}
          <div className="flex-1 bg-slate-600 p-8 overflow-y-auto hidden md:flex flex-col items-center">
            <div className="mb-4 text-center text-white/80 text-xs">
              ✦ 模拟纸张视觉排版预览区 (100% 真实 A4 A级排版宽度显示) ✦
            </div>
            
            <div className="bg-white shadow-2xl p-1 shrink-0">
              <PrintPDFLayout
                selectedQuestions={historyQuestions.filter((item) =>
                  selectedQuestionIds.has(item.id)
                )}
                config={pdfConfig}
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. Render raw printing paper outside (Essential for browser native @media print queries!) */}
      <PrintPDFLayout
        selectedQuestions={historyQuestions.filter((item) =>
          selectedQuestionIds.has(item.id)
        )}
        config={pdfConfig}
      />

      {/* 4. Single item inspect inspector Modal */}
      {activeDetailItem && (
        <MistakeDetailModal
          question={activeDetailItem}
          onClose={() => setActiveDetailItem(null)}
          onSave={handleUpdateItemInHistory}
          onPrintSingle={handlePrintSingleQuestion}
        />
      )}
    </div>
  );
}
