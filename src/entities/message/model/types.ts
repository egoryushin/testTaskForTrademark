export type MessageRole = 'user' | 'assistant';

export type MessageStatus = 'idle' | 'streaming' | 'completed';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  status: MessageStatus;
  timestamp: number;
}
