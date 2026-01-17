
export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  image?: {
    mimeType: string;
    data: string; // Base64
  };
  reasoning_details?: string;
  timestamp: number;
}

export interface UserProfile {
  id: string;
  username: string;
  email?: string;
}

export enum AuthMode {
  LOGIN = 'LOGIN',
  REGISTER = 'REGISTER'
}
