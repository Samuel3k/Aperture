export enum SessionStatus {
  Unborn,
  Running,
  Abandoned,
  Comatose,
}

export type Session = {
  name: string,
  id: bigint,
  state: SessionStatus
}
