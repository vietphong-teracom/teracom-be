export interface ServiceBlockItem {
  type: 'card' | 'numbered' | 'bullet' | 'stat';
  icon?: string;
  heading?: string;
  description?: string;
  step?: number;
  value?: string;
  label?: string;
}
