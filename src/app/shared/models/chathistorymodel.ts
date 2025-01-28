export interface ChatHistoryModel {
  type: string;
  message: string;
  option?: {
    value: string;
    isSelected: boolean;
  }[];
  dataType?: string;
}
