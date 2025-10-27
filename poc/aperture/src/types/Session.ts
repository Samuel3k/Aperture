export enum SessionState {
  Running = "Running",
  Unborn = "Unborn",
  Abandoned = "Abandoned",
  Comatose = "Comatose",
}

export type Session = {
  name: string,
  owner: string,
  with_access: string[],
  id: bigint,
  state: SessionState
}
