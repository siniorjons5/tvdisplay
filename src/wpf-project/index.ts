import JSZip from 'jszip';
import { configFiles } from './part1Config';
import { modelAndInterfaceFiles } from './part2ModelsInterfaces';
import { helperFiles } from './part3Helpers';
import { serviceFiles } from './part4Services';
import { controlAndViewModelFiles } from './part5ControlsViewModels';
import { viewAndResourceFiles } from './part6ViewsResources';
import type { WpfProjectFile } from './types';

export type { WpfProjectFile, WpfFileLanguage } from './types';

export const WPF_PROJECT_FILES: WpfProjectFile[] = [
  ...configFiles,
  ...modelAndInterfaceFiles,
  ...helperFiles,
  ...serviceFiles,
  ...controlAndViewModelFiles,
  ...viewAndResourceFiles,
];

export const FOLDER_ORDER: string[] = [
  'Root & Config',
  '.github/workflows',
  'Models',
  'Interfaces',
  'Helpers',
  'Services',
  'Controls',
  'ViewModels',
  'Views',
  'Resources',
  'Docs',
];

export async function downloadWpfProjectZip(): Promise<void> {
  const zip = new JSZip();
  const root = zip.folder('TVDisplayHost');
  if (!root) {
    throw new Error('Could not initialize ZIP archive.');
  }

  for (const file of WPF_PROJECT_FILES) {
    root.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'TVDisplayHost-net8-wpf-phase1.zip';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadSingleFile(file: WpfProjectFile): void {
  const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
