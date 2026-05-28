/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SimilarQuestion {
  id: string;
  text: string;
  options?: string[];
  answer: string;
  explanation: string;
}

export interface IncorrectQuestion {
  id: string;
  originalText: string;
  originalOptions?: string[];
  originalAnswer?: string;
  userAnswer?: string;
  knowledgePoint: string;
  subject: string;
  imageUrl?: string; // Cache base64 URL for history display
  createdAt: string;
  similarQuestions: SimilarQuestion[];
}

export interface OCRResult {
  text: string;
  options?: string[];
  standardAnswer?: string;
  userAnswer?: string;
  knowledgePoint: string;
  subject: string;
}
