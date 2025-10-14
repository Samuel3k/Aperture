export type Session = {
    name: string,
    id: bigint
    activeUsers: number,
    status: SessionStatus
    owner: string,
}
 
export enum SessionStatus {
    Unborn,
    Running,
    Abandoned,
    Comatose,
}