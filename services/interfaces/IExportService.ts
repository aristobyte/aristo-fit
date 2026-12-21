export interface IExportService {
  createJSON(): Promise<string>;
  exportData(title: string): Promise<void>;
}
