/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { IncorrectQuestion, SimilarQuestion } from "../types";
import { X, RefreshCw, Printer, CheckCircle, HelpCircle, FileText, Info, Award } from "lucide-react";

interface MistakeDetailModalProps {
  question: IncorrectQuestion;
  onClose: () => void;
  onSave: (updatedQuestion: IncorrectQuestion) => void;
  onPrintSingle: (question: IncorrectQuestion) => void;
}

export const MistakeDetailModal: React.FC<MistakeDetailModalProps> = ({
  question,
  onClose,
  onSave,
  onPrintSingle,
}) => {
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [activeSimilarTab, setActiveSimilarTab] = useState<number>(0);
  const [showSimAnswer, setShowSimAnswer] = useState<Record<string, boolean>>({});

  // Helpfully highlight critical mistake keywords
  const renderHighlightedExplanation = (text: string) => {
    if (!text) return null;
    const keywords = ["易错点", "常见错误", "温馨提示", "注意", "避免", "陷阱", "漏掉", "混淆", "忘记", "错误是"];
    let formatted = text;
    
    // Convert markdownbold **word** to bold spans
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong class="text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 font-bold font-sans">$1</strong>');
    
    // Inject custom CSS styling for high-frequency terms
    keywords.forEach(word => {
      const regex = new RegExp(`(${word})`, "g");
      formatted = formatted.replace(
        regex,
        '<span class="text-red-600 font-bold bg-red-50 px-1 rounded border border-red-100">$1</span>'
      );
    });

    return <div className="leading-relaxed text-slate-700 whitespace-pre-wrap text-sm" dangerouslySetInnerHTML={{ __html: formatted }} />;
  };

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    setErrorText("");
    try {
      const response = await fetch("/api/generate-similar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalText: question.originalText,
          knowledgePoint: question.knowledgePoint,
          subject: question.subject,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "请求生成题目失败");
      }

      const data = await response.json();
      if (!data.similarQuestions || data.similarQuestions.length === 0) {
        throw new Error("模型未能生成题目，请点击重新生成");
      }

      const updatedQuestions: SimilarQuestion[] = data.similarQuestions.map((q: any, i: number) => ({
        id: `sim-${Date.now()}-${i}`,
        text: q.text,
        options: q.options || [],
        answer: q.answer,
        explanation: q.explanation,
      }));

      const updatedItem: IncorrectQuestion = {
        ...question,
        similarQuestions: updatedQuestions,
      };

      onSave(updatedItem);
      setActiveSimilarTab(0);
      setShowSimAnswer({});
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "生成失败，请重试。");
    } finally {
      setIsRegenerating(false);
    }
  };

  const toggleSimAnswer = (simId: string) => {
    setShowSimAnswer((prev) => ({
      ...prev,
      [simId]: !prev[simId],
    }));
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto no-print">
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col transition-all border border-slate-100"
        onClick={(e) => e.stopPropagation()}
        id="mistake-detail-modal"
      >
        {/* Modal Header */}
        <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="bg-blue-600 text-white font-medium px-3 py-1 rounded-full text-xs shrink-0 shadow-sm shadow-blue-500/20">
              {question.subject}
            </span>
            <h3 className="font-semibold text-slate-800 text-base md:text-lg max-w-[400px] truncate">
              {question.knowledgePoint}
            </h3>
            <span className="text-[11px] text-slate-400 hidden sm:inline">
              录入于 {new Date(question.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPrintSingle(question)}
              className="px-3 py-1.5 hover:bg-slate-200/60 rounded-lg text-slate-600 hover:text-slate-900 text-xs font-medium transition flex items-center gap-1 border border-slate-200"
              title="单独打印此错题及针对变式题"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>单独打印</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/50">
          {errorText && (
            <div className="bg-red-50 text-red-600 text-xs px-4 py-3 rounded-xl border border-red-100 flex items-center gap-2">
              <Info className="w-4 h-4 shrink-0" />
              <span>{errorText}</span>
            </div>
          )}

          {/* Original Question Card block */}
          <div className="bg-white rounded-xl p-5 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <div className="p-1 px-1.5 bg-rose-50 text-rose-600 rounded font-bold text-xs">原错</div>
              <h4 className="font-semibold text-slate-800 text-sm flex-1">我的错题回顾</h4>
              {question.imageUrl && (
                <span className="text-[11px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                  附含拍照识别底片
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Left Column: Details */}
              <div className={`${question.imageUrl ? "md:col-span-8" : "md:col-span-12"} space-y-4`}>
                <div className="bg-slate-50/70 rounded-xl p-4 border border-slate-100 min-h-[80px]">
                  <p className="text-[13px] text-slate-700 whitespace-pre-wrap leading-relaxed select-all">
                    {question.originalText}
                  </p>
                  
                  {question.originalOptions && question.originalOptions.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-200/50">
                      {question.originalOptions.map((opt, optIndex) => (
                        <div key={optIndex} className="text-xs text-slate-600 font-sans">
                          {opt}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="bg-rose-50/50 p-3 rounded-lg border border-rose-100/60">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-rose-500 block mb-1">
                      我的原错答案
                    </span>
                    <p className="text-xs font-bold text-rose-700">
                      {question.userAnswer ? question.userAnswer : "暂无输入原答案"}
                    </p>
                  </div>
                  <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-100/60">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-emerald-500 block mb-1">
                      标准答案参考
                    </span>
                    <p className="text-xs font-bold text-emerald-700">
                      {question.originalAnswer ? question.originalAnswer : "未配置，参见大解析"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Original Image (If present) */}
              {question.imageUrl && (
                <div className="md:col-span-4 flex flex-col items-center justify-center bg-slate-100 rounded-xl border border-slate-200 overflow-hidden group min-h-[160px] relative">
                  <img
                    src={question.imageUrl}
                    alt="Original question screenshot"
                    referrerPolicy="no-referrer"
                    className="max-h-52 w-auto object-contain p-2 hover:scale-105 transition duration-300"
                  />
                </div>
              )}
            </div>
          </div>

          {/* 3 Similar Questions (举一反三) Block */}
          <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
            {/* similar header with regenerate button */}
            <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-gradient-to-r from-emerald-50/50 via-white to-white">
              <div className="flex items-center gap-2">
                <div className="p-1 px-1.5 bg-emerald-500 text-white rounded font-bold text-xs uppercase shadow-sm shadow-emerald-500/20">
                  变式
                </div>
                <h4 className="font-semibold text-slate-800 text-sm">
                  智能举一反三训练（大模型相似命题）
                </h4>
              </div>
              <button
                onClick={handleRegenerate}
                disabled={isRegenerating}
                className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-800 rounded-lg text-xs font-medium transition flex items-center gap-1.5 border border-emerald-200/60 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? "animate-spin" : ""}`} />
                <span>{isRegenerating ? "正在努力出题中..." : "重新生成题目"}</span>
              </button>
            </div>

            {/* Content loading state */}
            {isRegenerating ? (
              <div className="p-12 flex flex-col items-center justify-center text-slate-500 gap-4">
                <div className="relative flex items-center justify-center">
                  <div className="w-12 h-12 border-4 border-emerald-200 rounded-full animate-ping"></div>
                  <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin absolute" />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-slate-800 font-medium text-sm">教师顾问正在为您重新定制 3 道变式题...</p>
                  <p className="text-xs text-slate-400">我们将重新分析本考题，从不同考查角度编写新的相似考核内容及易错解析。</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row min-h-[300px]">
                {/* Tabs selection sidebar inside modal design */}
                <div className="md:w-56 border-r border-slate-100 bg-slate-50/30 p-2 space-y-1 flex md:flex-col flex-row gap-1">
                  {question.similarQuestions &&
                    question.similarQuestions.map((sim, index) => (
                      <button
                        key={sim.id}
                        onClick={() => setActiveSimilarTab(index)}
                        className={`w-full text-left px-3.5 py-3 rounded-lg text-xs font-medium transition flex items-center gap-2 ${
                          activeSimilarTab === index
                            ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/10"
                            : "bg-transparent text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span className="truncate">相似变式练习-{index + 1}</span>
                      </button>
                    ))}
                </div>

                {/* Question body viewer panel */}
                <div className="flex-1 p-6 space-y-5">
                  {question.similarQuestions && question.similarQuestions[activeSimilarTab] ? (
                    (() => {
                      const currentSim = question.similarQuestions[activeSimilarTab];
                      const isAnswerOpen = !!showSimAnswer[currentSim.id];

                      return (
                        <div className="space-y-4">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded">
                              专项变式练习题 {activeSimilarTab + 1}
                            </span>
                          </div>

                          {/* Exercise body */}
                          <div className="text-slate-800 text-[13px] whitespace-pre-wrap leading-relaxed select-text font-serif bg-slate-50/40 p-4 rounded-xl border border-slate-100">
                            {currentSim.text}
                          </div>

                          {/* options */}
                          {currentSim.options && currentSim.options.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pl-2">
                              {currentSim.options.map((opt, subIdx) => (
                                <div
                                  key={subIdx}
                                  className="p-2 px-3 rounded-lg border border-slate-100 bg-slate-50 text-xs text-slate-700"
                                >
                                  {opt}
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Toggle expand solutions and alerts */}
                          <div className="pt-3">
                            <button
                              onClick={() => toggleSimAnswer(currentSim.id)}
                              className={`w-full py-2.5 px-4 rounded-xl text-xs font-medium border transition flex items-center justify-center gap-1.5 ${
                                isAnswerOpen
                                  ? "bg-slate-800 text-white border-slate-800 hover:bg-slate-900"
                                  : "bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-600/10"
                              }`}
                            >
                              {isAnswerOpen ? (
                                <>
                                  <HelpCircle className="w-4 h-4" />
                                  <span>隐藏参考解答及易错分析</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="w-4 h-4" />
                                  <span>查看参考解答与易错剖析</span>
                                </>
                              )}
                            </button>

                            {isAnswerOpen && (
                              <div className="mt-4 bg-amber-50/20 rounded-xl p-5 border border-amber-200/50 shadow-xs space-y-3">
                                <div>
                                  <span className="text-[10px] text-amber-800 font-bold tracking-widest block uppercase mb-1">
                                    【标准正解】
                                  </span>
                                  <div className="text-xs font-bold text-stone-900 bg-white/80 border border-amber-200/20 px-3 py-1.5 inline-block rounded">
                                    {currentSim.answer}
                                  </div>
                                </div>

                                <div className="pt-2 border-t border-amber-200/30">
                                  <span className="text-[10px] text-red-800 font-bold tracking-widest block uppercase mb-1.5">
                                    【核心讲评与易错防坑指南】
                                  </span>
                                  <div className="pl-1">
                                    {renderHighlightedExplanation(currentSim.explanation)}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      暂无相似题目，请点击上方重新生成试题。
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-100 px-6 py-4 flex justify-between items-center">
          <p className="text-[11px] text-slate-400">
            温馨提示：点击“重新生成题目”将完全重构这 3 道相似变式训练题及解析。
          </p>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold transition shadow-sm"
          >
            完成查看
          </button>
        </div>
      </div>
    </div>
  );
};
