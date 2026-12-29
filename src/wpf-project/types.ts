export type WpfFileLanguage = 'csharp' | 'xaml' | 'xml' | 'yaml' | 'markdown' | 'text';

export interface WpfProjectFile {
  path: string;
  folder: string;
  name: string;
  language: WpfFileLanguage;
  descriptionFa: string;
  descriptionEn: string;
  content: string;
}
