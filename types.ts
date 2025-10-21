export type AuraState = 'idle' | 'listening' | 'thinking' | 'speaking';

export type ResponseContent = {
  type: 'text' | 'image' | null;
  data: string | null;
};
