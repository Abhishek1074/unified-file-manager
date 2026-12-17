import { createContext, useContext, type ReactNode } from "react";
import type { FileService } from "@ufm/file-core";

const FileServiceContext = createContext<FileService | null>(null);

export function FileManagerProvider({ service, children }: { service: FileService; children: ReactNode }) {
  return <FileServiceContext.Provider value={service}>{children}</FileServiceContext.Provider>;
}

export function useFileService(): FileService {
  const service = useContext(FileServiceContext);
  if (!service) throw new Error("useFileService must be used inside <FileManagerProvider>");
  return service;
}
