/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { Upload, Image, HelpCircle, AlertCircle, Camera } from "lucide-react";

interface UploadSectionProps {
  onImageSelected: (base64Str: string) => void;
}

export const UploadSection: React.FC<UploadSectionProps> = ({ onImageSelected }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [errorText, setErrorText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    setErrorText("");

    // Verify it is a valid image file
    if (!file.type.startsWith("image/")) {
      setErrorText("不支持的类型。请上传统一的 JPEG/PNG 图片格式。");
      return;
    }

    // Limit size to ~10MB (client-side precaution)
    if (file.size > 10 * 1024 * 1024) {
      setErrorText("图片体积过大（上限 10MB），请压缩后再试。");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onImageSelected(reader.result);
      } else {
        setErrorText("读取图片档案出错。");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const triggerPicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      {errorText && (
        <div className="bg-rose-50 text-rose-600 text-xs px-4 py-3 rounded-xl border border-rose-100 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorText}</span>
        </div>
      )}

      {/* Drag & Drop Area */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerPicker}
        className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center gap-4 cursor-pointer transition min-h-[280px] bg-white ${
          isDragActive
            ? "border-blue-500 bg-blue-50/10 scale-[0.99] shadow-inner"
            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/40"
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />

        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center shadow-xs">
          <Upload className="w-8 h-8" />
        </div>

        <div className="text-center space-y-1.5">
          <p className="text-slate-700 font-semibold text-sm md:text-base">
            拖拽错题图片到此处，或 <span className="text-blue-600 hover:underline">点击进行选择</span>
          </p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
            支持手机拍照、截屏图。为了更好的 OCR 识别，请确保光线明亮、字迹工整清晰、不倾斜。
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-2 text-slate-500 text-xs font-medium">
          <span className="bg-slate-100 px-2.5 py-1 rounded-md flex items-center gap-1">
            <Image className="w-3.5 h-3.5" /> 本地相册
          </span>
          <span className="bg-slate-100 px-2.5 py-1 rounded-md flex items-center gap-1">
            <Camera className="w-3.5 h-3.5" /> 手机快照
          </span>
        </div>
      </div>

      <div className="bg-blue-50/40 rounded-xl p-4 border border-blue-100/50 flex gap-3 text-slate-600">
        <HelpCircle className="w-4 h-4 shrink-0 text-blue-500 mt-0.5" />
        <div className="text-[11px] leading-relaxed">
          <p className="font-semibold text-blue-900 mb-0.5">如何达到最佳识别效果？</p>
          <ul className="list-disc list-inside space-y-0.5 text-slate-600">
            <li>每次只上传一张错题图片，并尽量裁剪掉周边多余的书本边缘或背景。</li>
            <li>大模型支持识别复杂数理化公式、学科特殊字母、画作图表注解和手写涂鸦。</li>
            <li>如果大模型未能识别出正确解，您可在下一步直接通过双手打字进行补充修撰。</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
