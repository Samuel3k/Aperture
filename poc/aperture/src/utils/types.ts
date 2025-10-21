export type Session = {
    id: bigint,
    activeUsers: number,
    ownerName: string,
    status: SessionStatus,
    config: SessionConfig
}
 
export enum SessionStatus {
    Unborn,
    Running,
    Abandoned,
    Comatose,
}

export type SessionConfig = {
    name: string,
    owner: bigint,
    maxRam: number,
    image: string
}