export interface IResponseData {
  code: number;
  message: {
    arabic: string;
    english: string;
  };
  data?: any;
  totalPages?: number;
  totalItems?: number;
}
