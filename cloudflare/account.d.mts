declare const worker: {
  fetch: (
    request: Request,
    env: Record<string, unknown>,
    dependencies?: {
      privateWorkspaceEnabled?: boolean;
      validateProjectImport: (input: unknown) => {
        valid: boolean;
        project?: { id: string };
      };
    },
  ) => Promise<Response>;
};
export default worker;

export function validRaster(photo: unknown): boolean;
