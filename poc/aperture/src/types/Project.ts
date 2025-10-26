import { Session } from "./Session";

export interface Project {
  id: bigint;
  name: string;
  owner: string;
  members: [string];
  issues: [Issue];
  sessions: [Session];
}

export interface Issue {
  id: bigint;
  projectId: bigint;
  authorId: bigint;
  number: bigint;
  assigneeIds: bigint[];
  title: string;
  description: string;
  weight: bigint;
  status: string; // Could be an enum
  createdAt: Date;
}