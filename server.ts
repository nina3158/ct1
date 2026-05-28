/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up large JSON payload handling for image uploads
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// Lazy initializer for Google Gen AI client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("请在右上角「设置 > Secrets」面板中配置 GEMINI_API_KEY 密钥后再开始使用功能。");
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiInstance;
}

// Parse standard helper for Data URL to base64
function parseDataUrl(dataUrl: string) {
  const matches = dataUrl.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error("图片格式无效。请重新上传普通的 JPEG/PNG 图片。");
  }
  return {
    mimeType: matches[1],
    data: matches[2],
  };
}

// 1. OCR Text + Knowledge Point Extraction API
app.post("/api/ocr", async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: "未接收到图片数据" });
    }

    const { mimeType, data } = parseDataUrl(image);
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType,
            data,
          },
        },
        {
          text: `你是一个专业的全科课外名师，具备高超的题目提取与解析功底。请分析这张图片，识别图中的错题：
如果图片中有学生手写笔迹（作答），请一并识别提取出来。
请返回格式化 JSON 数据，保证包含：题目主体文本、选择题选项、最精准的核心知识点（如‘凸透镜成像规律’、‘现在完成时’、‘一元二次方程根的判别式’）、以及学科属性。`,
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: {
              type: Type.STRING,
              description: "题目主体文本内容。如果图片内有公式，请用标准排版字符（或适度使用 LaTeX 公式，但务必在文本中连贯清晰可读）。"
            },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "如果该题是单项或多项选择题，提取选项（如 ['A. xxx', 'B. xxx']）。如果不是选择题，返回空数组 []。"
            },
            standardAnswer: {
              type: Type.STRING,
              description: "该题的标准答案或正确选项。结合题目本身进行解算，给出极简极准的最终答案。"
            },
            userAnswer: {
              type: Type.STRING,
              description: "图中的学生原答案（可能由手写痕迹、涂鸦或勾选体现）。如果难以辨认或不存在，请留空字符串。"
            },
            knowledgePoint: {
              type: Type.STRING,
              description: "核心知识点。考查的最精准核心考点，控制在 15 个字内（例如：'一元二次方程根的判别式'）。"
            },
            subject: {
              type: Type.STRING,
              description: "题目分类学科（如：数学、语文、英语、物理、化学、生物、科学、政治等）。"
            }
          },
          required: ["text", "options", "standardAnswer", "userAnswer", "knowledgePoint", "subject"]
        }
      }
    });

    if (!response.text) {
      throw new Error("AI 未能识别或返回该题。请更换清晰正向的手写或打印题目重新尝试。");
    }

    const result = JSON.parse(response.text.trim());
    res.json(result);
  } catch (error: any) {
    console.error("OCR API error:", error);
    res.status(500).json({ error: error.message || "错题识别出错，请重试。" });
  }
});

// 2. Similar Question Generation (举一反三) API
app.post("/api/generate-similar", async (req, res) => {
  try {
    const { originalText, knowledgePoint, subject } = req.body;
    if (!originalText || !knowledgePoint) {
      return res.status(400).json({ error: "缺少 originalText 或 knowledgePoint 核心要素" });
    }

    const ai = getGeminiClient();
    const prompt = `你是一个资深全科名师，拥有出色的命题和题目剖析能力。
我们将给出一道学生做错的原题、该题涉及的【核心知识点】以及【学科分类】。
请针对此核心知识点，智能设计 3 道相似题目，以达到“举一反三”的训练目的。

【原错题内容】
${originalText}

【考查核心知识点】
${knowledgePoint}

【所属学科】
${subject || "通用"}

【生成要求】
1. 变式多样性：3 道题目应处于同一个核心知识点下，但从不同应用场景、逆向思维、或考法变式来命题。
2. 难度对齐：难度应当与原题相当或呈层层递进的细微梯度。
3. 易错点重点分析：在每道题的「解析(explanation)」中，必须着重指出：学生做这道题的【最常见易错点/混淆漏洞陷阱】是什么！一针见血，以便学生打印练习时随时查缺补漏，建立扎实的理解。
4. 字句提炼：解答和解析要科学精确、言简意赅。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            similarQuestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: {
                    type: Type.STRING,
                    description: "相似变式练习卷题目的文字内容。如果是选择题，就只写题目内容本身，选项放入 options 中。"
                  },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "如果是选择题，提供 ABCD 等选项数组。如果不是并属于主观题/填空题，留空数组 []。"
                  },
                  answer: {
                    type: Type.STRING,
                    description: "题目的标准答案（包含最终主要数值或核心作答步骤/关键字）。"
                  },
                  explanation: {
                    type: Type.STRING,
                    description: "详细解答与易错点重点剖析。格式如：‘【核心解析】... 【易错防坑指南】此题很多同学容易忽略... 导致出错。’"
                  }
                },
                required: ["text", "options", "answer", "explanation"]
              }
            }
          },
          required: ["similarQuestions"]
        }
      }
    });

    if (!response.text) {
      throw new Error("举一反三题目生成失败，大模型未响应。");
    }

    const result = JSON.parse(response.text.trim());
    res.json(result);
  } catch (error: any) {
    console.error("Generate similar error:", error);
    res.status(500).json({ error: error.message || "智能自动命题服务遇到了技术故障。" });
  }
});

// Configure development or production static/Vite endpoints
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
