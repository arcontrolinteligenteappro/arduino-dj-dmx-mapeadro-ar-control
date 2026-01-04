
export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface ArduinoProject {
  id: string;
  name: string;
  description: string;
  code: string;
  category: 'Sound' | 'DMX' | 'Hybrid';
}

export type DMXChannel = {
  channel: number;
  value: number;
  label: string;
};
