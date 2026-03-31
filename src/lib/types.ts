export interface WashRecord {
  id: string;
  created_at: string;
  operator: string;
  sheets: number;
  hours: number;
  minutes: number;
  total_min: number;
  efficiency: number;
  note: string;
}
