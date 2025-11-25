export interface ScriptData {
  longScript: string;
  shortScript: string;
  titles: string[];
  description: string;
  tags: string;
}

export interface GeneratedContent extends ScriptData {
  id: string;
  query: string;
  timestamp: number;
  sources?: Array<{
    title?: string;
    uri?: string;
  }>;
}

export interface HistoryItem {
  id: string;
  query: string;
  timestamp: number;
  data: ScriptData;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}