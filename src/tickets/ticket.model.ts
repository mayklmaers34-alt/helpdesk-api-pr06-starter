export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export interface Ticket {
  id: number;
  title: string;
  description?: string;
  priority: string;
  authorId: number;
  assigneeId: number | null;
  status: TicketStatus;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: number;
  ticketId: number;
  authorId: number;
  text: string;
  createdAt: string;
}