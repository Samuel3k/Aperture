export enum SessionState {
  Unborn,
  Running,
  Abandoned,
  Comatose,
}

export type Session = {
  name: string,
  id: bigint,
  state: SessionState
}
