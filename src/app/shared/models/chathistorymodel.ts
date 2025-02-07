export interface ChatHistoryModel {
  type: string;
  message: string;
  inputType?: string;
  option?: {
    value: string;
    isSelected: boolean;
  }[];
  dataType?: string;
}
