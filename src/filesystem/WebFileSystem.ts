import { canonicalisePath } from "../util";
import type { IFileSystem } from "./IFileSystem";
import { VirtualFile } from "./VirtualFile";

/**
 * {@link IFileSystem} implementation that reads files with `fetch()`.
 *
 * Supports a configurable path prefix for e.g. serving assets from a nested path.
 */
export class WebFileSystem implements IFileSystem {
  /**
   * Optional path prefix to prepend to all requested file paths.
   *
   * Requests will be formatted as `<prefix>/<path>`.
   */
  public prefix: string | undefined;

  /**
   * @param prefix Optional path prefix to prepend to all requested file paths.
   */
  public constructor(prefix?: string) {
    this.prefix = prefix;
  }

  public async readFile(path: string): Promise<VirtualFile> {
    const url = this.getUrlForPath(path);
    const result = await fetch(url);
    const fileBytes = await result.arrayBuffer();
    return new VirtualFile(
      new Uint8Array(fileBytes),
    );
  }

  private getUrlForPath(path: string): string {
    if (this.prefix) {
      return canonicalisePath(this.prefix + '/' + canonicalisePath(path));
    } else {
      return path;
    }
  }
}
