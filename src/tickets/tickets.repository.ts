import { Ticket, Comment } from './ticket.model.js';

export abstract class TicketsRepository {
  abstract findAll(filter?: any): Promise<Ticket[]> | Ticket[];
  abstract findById(id: number): Promise<Ticket | undefined> | Ticket | undefined;
  abstract create(data: Omit<Ticket, 'id'>): Promise<Ticket> | Ticket;
  abstract update(id: number, patch: Partial<Ticket>): Promise<Ticket | undefined> | Ticket | undefined;
  abstract remove(id: number): Promise<boolean> | boolean;
  
  abstract findComments(ticketId: number): Promise<Comment[]> | Comment[];
  abstract addComment(data: Omit<Comment, 'id'>): Promise<Comment> | Comment;
}