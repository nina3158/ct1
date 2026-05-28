/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { IncorrectQuestion } from "../types";

interface PrintPDFLayoutProps {
  selectedQuestions: IncorrectQuestion[];
  config: {
    paperTitle: string;
    studentNameHeader: boolean;
    showOriginal: boolean;
    showSimilar: boolean;
    solutionPosition: "immediate" | "end" | "hidden";
    spacingLines: number; // spacing lines to write answers (0 to 10)
  };
}

export const PrintPDFLayout: React.FC<PrintPDFLayoutProps> = ({
  selectedQuestions,
  config,
}) => {
  if (selectedQuestions.length === 0) {
    return (
      <div id="print-area" className="p-8 text-center text-gray-500">
        请选择至少一条错题记录进行打印
      </div>
    );
  }

  // Render horizontal dashed lines for student written spacing
  const renderWritingSpaces = (linesCount: number) => {
    if (linesCount <= 0) return null;
    return (
      <div className="my-4 no-print-force space-y-4">
        {Array.from({ length: linesCount }).map((_, i) => (
          <div
            key={i}
            className="border-b border-dashed border-gray-300 h-6 w-full"
          />
        ))}
      </div>
    );
  };

  return (
    <div id="print-area" className="p-12 max-w-[800px] mx-auto bg-white text-black min-h-screen leading-relaxed text-sm">
      {/* 1. Paper Title & Header */}
      <div className="text-center space-y-2 mb-8 print-page-header">
        <h1 className="text-2xl font-bold tracking-wide font-serif mb-2 text-black">
          {config.paperTitle || "错题举一反三强化特训巩固卷"}
        </h1>
        {config.studentNameHeader && (
          <div className="flex justify-center justify-items-center gap-6 text-xs text-black border-b border-black pb-4 mb-4 font-serif">
            <span>学 科: __________________</span>
            <span>学 号: __________________</span>
            <span>学生姓名: _______________</span>
            <span>作答日期: ___年___月___日</span>
            <span>得 分: _______________</span>
          </div>
        )}
      </div>

      {/* 2. Main Question Section (Questions) */}
      <div className="space-y-8 font-serif">
        <h2 className="text-base font-bold border-b border-black pb-1 mb-4 select-none">
          第一部分：错题变式针对巩固训练
        </h2>

        {selectedQuestions.map((q, index) => {
          return (
            <div key={q.id} className="print-card break-inside-avoid">
              {/* Question Headline Header */}
              <div className="font-bold text-sm mb-2 flex justify-between items-start">
                <span>
                  第 {index + 1} 题. 【原错题回放】（知识点：
                  <span className="print-highlight">{q.knowledgePoint}</span> | 学科：{q.subject}）
                </span>
              </div>

              {/* Original Question Content */}
              {config.showOriginal && (
                <div className="pl-4 mb-4 border-l-2 border-black/30">
                  <p className="whitespace-pre-wrap text-black/90 text-[13px]">{q.originalText}</p>
                  
                  {q.originalOptions && q.originalOptions.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {q.originalOptions.map((opt, oIdx) => (
                        <div key={oIdx} className="text-[13px] pl-2">{opt}</div>
                      ))}
                    </div>
                  )}

                  {/* Immediate Solution Mode: Original explanation directly below */}
                  {config.solutionPosition === "immediate" && (
                    <div className="mt-3 bg-gray-50 p-3 text-xs leading-relaxed rounded border border-gray-100 no-print-bg">
                      <div className="font-bold text-red-700">【参考答案】{q.originalAnswer || "未设定"}</div>
                      {q.userAnswer && (
                        <div className="text-gray-600 mt-1">【原错笔迹】：{q.userAnswer}</div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Writing Spaces for Original Question */}
              {config.solutionPosition !== "immediate" && renderWritingSpaces(config.spacingLines)}

              {/* Similar Questions (举一反三) list under this item */}
              {config.showSimilar && q.similarQuestions && q.similarQuestions.length > 0 && (
                <div className="mt-4 pl-4 space-y-6">
                  <div className="text-xs font-semibold text-black border-b border-dashed border-gray-300 pb-1 mb-3">
                    ▼ 类似考点针对性举一反三变式训练 (3 题)
                  </div>
                  
                  {q.similarQuestions.map((sim, simIdx) => (
                    <div key={sim.id} className="space-y-2 break-inside-avoid">
                      <div className="font-medium text-[13px] flex items-start gap-1">
                        <span className="font-bold flex-shrink-0">({index + 1}-{simIdx + 1})</span>
                        <div className="whitespace-pre-wrap">{sim.text}</div>
                      </div>

                      {sim.options && sim.options.length > 0 && (
                        <div className="grid grid-cols-2 gap-2 pl-6">
                          {sim.options.map((opt, sOptIdx) => (
                            <div key={sOptIdx} className="text-[13px]">{opt}</div>
                          ))}
                        </div>
                      )}

                      {/* User response blanks */}
                      {config.solutionPosition !== "immediate" && renderWritingSpaces(config.spacingLines)}

                      {/* Immediate explanation mode */}
                      {config.solutionPosition === "immediate" && (
                        <div className="bg-amber-50/40 p-4 rounded text-xs border border-amber-100/50 mt-2 pl-6 no-print-bg">
                          <div className="font-bold text-emerald-800">【正确答案】{sim.answer}</div>
                          <div className="text-stone-700 mt-1 whitespace-pre-wrap leading-relaxed">
                            {sim.explanation}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 3. Solutions Section (If printed at the end) */}
      {config.solutionPosition === "end" && (
        <div className="mt-16 pt-8 border-t-2 border-black/40 font-serif print-page-break">
          <h2 className="text-base font-bold border-b border-black pb-1 mb-6 text-center tracking-widest">
            第二部分：参考答案与易错防坑详解 (非卖品)
          </h2>
          <div className="space-y-8">
            {selectedQuestions.map((q, qIdx) => (
              <div key={q.id} className="space-y-4 break-inside-avoid">
                <div className="font-bold text-sm bg-gray-100 px-3 py-1 text-black">
                  第 {qIdx + 1} 题 核心知识：{q.knowledgePoint} (微调解析)
                </div>

                {config.showOriginal && (
                  <div className="pl-4 border-l-2 border-red-700">
                    <span className="font-bold text-xs text-red-800 flex justify-between">
                      原错题参考解答:
                      {q.userAnswer && (
                        <span className="text-gray-500 font-normal">原错作答: {q.userAnswer}</span>
                      )}
                    </span>
                    <div className="text-xs text-gray-800 mt-1 bg-red-50/10 p-2 rounded">
                      标准回复：{q.originalAnswer || "按题目详细思路分析"}
                    </div>
                  </div>
                )}

                {config.showSimilar && q.similarQuestions && q.similarQuestions.length > 0 && (
                  <div className="space-y-4 pl-4 mt-2">
                    <span className="font-bold text-xs text-emerald-950 block">▼ 举一反三变式题参考答案及分析：</span>
                    {q.similarQuestions.map((sim, simIdx) => (
                      <div key={sim.id} className="border-b border-dotted border-gray-200 pb-2">
                        <div className="text-xs font-bold text-emerald-800">
                          结合变式 ({qIdx + 1}-{simIdx + 1}) 答案：{sim.answer}
                        </div>
                        <div className="text-xs text-gray-700 mt-1 pl-2 border-l border-gray-400 whitespace-pre-wrap leading-relaxed">
                          {sim.explanation}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Small design footprint on bottom */}
      <div className="mt-12 text-center text-[10px] text-gray-400 border-t border-gray-100 pt-4 font-mono select-none">
        由【错题举一反三打印机】提供智能排版与生成服务 · 勤加练习见成效
      </div>
    </div>
  );
};
