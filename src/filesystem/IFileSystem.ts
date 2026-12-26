import { VirtualFile } from "./VirtualFile";

export interface IFileSystem {
  /**
   * Read the file data at a given path.
   * @param path Path to read from.
   * @returns Data of the file.
   */
  readFile(path: string): Promise<VirtualFile>;
}
