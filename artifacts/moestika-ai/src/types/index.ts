export type Role = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  image?: string | null;
  streaming?: boolean;
  createdAt: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface AIModel {
  id: string;
  name: string;
  description?: string;
  contextLength?: number;
  free?: boolean;
}

export interface ChatSettings {
  modelId: string;
  temperature: number;
  topP: number;
  maxTokens: number;
  streaming: boolean;
}
