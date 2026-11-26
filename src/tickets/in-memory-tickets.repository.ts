import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { TicketsRepository } from './tickets.repository.js';
import { Ticket, Comment } from './ticket.model.js';
import { TICKETS_SEED } from './tickets.seed.js';

@Injectable()
export class InMemoryTicketsRepository extends TicketsRepository implements OnModuleInit {
  private items: Ticket[] = [];
  private comments: Comment[] = [];
  private nextId = 1;
  private nextCommentId = 1;
  private readonly logger = new Logger(InMemoryTicketsRepository.name);

  onModuleInit(): void {
    this.items = TICKETS_SEED.map((t) => ({ ...t, tags: [...t.tags] }));
    this.nextId = Math.max(0, ...this.items.map((t) => t.id)) + 1;
    this.logger.log(`Завантажено заявок: ${this.items.length}`);
  }

  async findAll(filter?: any): Promise<Ticket[]> {
    return this.items.map(t => ({ ...t, tags: [...t.tags] }));
  }

  async findById(id: number): Promise<Ticket | undefined> {
    const ticket = this.items.find(t => t.id === id);
    return ticket ? { ...ticket, tags: [...ticket.tags] } : undefined;
  }

  async create(ticket: Omit<Ticket, 'id'>): Promise<Ticket> {
    const newTicket: Ticket = { ...ticket, id: this.nextId++, tags: ticket.tags ? [...ticket.tags] : [] };
    this.items.push(newTicket);
    return { ...newTicket, tags: [...newTicket.tags] };
  }

  async update(id: number, patch: Partial<Ticket>): Promise<Ticket | undefined> {
    const index = this.items.findIndex(t => t.id === id);
    if (index === -1) return undefined;
    
    const existing = this.items[index];
    const updated = { ...existing };
    
    for (const key of Object.keys(patch) as (keyof Ticket)[]) {
      if (patch[key] !== undefined) {
         // @ts-ignore
        updated[key] = patch[key];
      }
    }
    
    this.items[index] = updated;
    return { ...updated, tags: [...updated.tags] };
  }

  async remove(id: number): Promise<boolean> {
    const index = this.items.findIndex(t => t.id === id);
    if (index === -1) return false;
    
    this.items.splice(index, 1);
    this.comments = this.comments.filter(c => c.ticketId !== id); // Каскадне видалення коментарів
    return true;
  }

  async findComments(ticketId: number): Promise<Comment[]> {
    return this.comments.filter(c => c.ticketId === ticketId).map(c => ({ ...c }));
  }

  async addComment(data: Omit<Comment, 'id'>): Promise<Comment> {
    const newComment = { ...data, id: this.nextCommentId++ };
    this.comments.push(newComment);
    return { ...newComment };
  }
}