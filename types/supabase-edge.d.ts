declare module "std/server" {
  export type EdgeHandler = (req: Request) => Response | Promise<Response>;

  export function serve(handler: EdgeHandler): void;
}
