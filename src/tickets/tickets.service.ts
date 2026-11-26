import { Injectable, Inject, NotFoundException, UnprocessableEntityException, HttpException, HttpStatus } from '@nestjs/common';
import { TicketsRepository } from './tickets.repository.js';
import { UsersService } from '../users/users.service.js';
import { CLOCK, type Clock } from '../common/clock.js';
import { Ticket, Comment, TicketStatus } from './ticket.model.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import { TicketsQueryDto } from './dto/tickets-query.dto.js';
import { ChangeStatusDto } from './dto/change-status.dto.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { Page, paginate } from '../common/page.js';
import { STATUS_TRANSITIONS } from './ticket-status.js';
import { PageQueryDto } from '../common/page.js';

@Injectable()
export class TicketsService {
  constructor(
    private readonly repo: TicketsRepository,
    private readonly users: UsersService,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async findAll(query: TicketsQueryDto): Promise<Page<Ticket>> {
    let items = await this.repo.findAll(); 

    if (query.status) items = items.filter(t => t.status === query.status);
    if (query.priority) items = items.filter(t => t.priority === query.priority);
    if (query.authorId) items = items.filter(t => t.authorId === query.authorId);
    if (query.assigneeId) items = items.filter(t => t.assigneeId === query.assigneeId);
    if (query.q) {
      const search = query.q.toLowerCase();
      items = items.filter(t => 
        t.title.toLowerCase().includes(search) || 
        (t.description && t.description.toLowerCase().includes(search))
      );
    }

    const priorityWeights: Record<string, number> = { low: 1, medium: 2, high: 3, critical: 4 };
    
    items.sort((a, b) => {
      let comparison = 0;
      switch (query.sort) {
        case 'createdAt': comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(); break;
        case '-createdAt': comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(); break;
        case 'priority': comparison = priorityWeights[a.priority] - priorityWeights[b.priority]; break;
        case '-priority': comparison = priorityWeights[b.priority] - priorityWeights[a.priority]; break;
      }
      return comparison !== 0 ? comparison : a.id - b.id;
    });

    return paginate(items, query.page, query.pageSize);
  }

  async findOne(id: number): Promise<Ticket> {
    const ticket = await this.repo.findById(id);
    if (!ticket) throw new NotFoundException();
    return ticket;
  }

  async create(input: CreateTicketDto): Promise<Ticket> {
    const author = this.users.find(input.authorId);
    if (!author) {
      throw new UnprocessableEntityException({
        message: 'Дані не відповідають вимогам',
        errors: [{ field: 'authorId', message: 'Автора не знайдено' }]
      });
    }

    const now = this.clock.now().toISOString();
    const newTicket = { ...input, status: 'open' as const, assigneeId: null, createdAt: now, updatedAt: now, tags: input.tags || [] };
    return this.repo.create(newTicket as any); 
  }

async update(id: number, patch: UpdateTicketDto): Promise<Ticket> {
    if (Object.values(patch).every(value => value === undefined)) {
      throw new UnprocessableEntityException({
        message: 'Дані не відповідають вимогам',
        errors: []
      });
    }

    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException();
    
    if (patch.assigneeId) {
        const assignee = this.users.find(patch.assigneeId);
        if (!assignee) {
            throw new UnprocessableEntityException({
                message: 'Дані не відповідають вимогам',
                errors: [{ field: 'assigneeId', message: 'Виконавця не знайдено' }]
            });
        }
    }

    const now = this.clock.now().toISOString();
    const updatedTicketData = { ...patch, updatedAt: now };
    
    const result = await this.repo.update(id, updatedTicketData);
    if(!result) throw new NotFoundException();
    return result;
  }

  async changeStatus(id: number, input: ChangeStatusDto): Promise<Ticket> {
    const ticket = await this.repo.findById(id);
    if (!ticket) throw new NotFoundException();

    const allowed = STATUS_TRANSITIONS[ticket.status];
    if (!allowed.includes(input.status as TicketStatus)) {
      throw new HttpException({ allowed }, HttpStatus.CONFLICT);
    }

    const result = await this.repo.update(id, { status: input.status as TicketStatus, updatedAt: this.clock.now().toISOString() });
    if(!result) throw new NotFoundException();
    return result;
  }

  async remove(id: number): Promise<void> {
    const removed = await this.repo.remove(id);
    if (!removed) throw new NotFoundException();
  }

  async getComments(ticketId: number, query: PageQueryDto): Promise<Page<Comment>> {
    const ticket = await this.repo.findById(ticketId);
    if (!ticket) throw new NotFoundException();
    const comments = await this.repo.findComments(ticketId);
    return paginate(comments, query.page, query.pageSize);
  }

  async getComment(ticketId: number, commentId: number): Promise<Comment> {
    const comments = await this.repo.findComments(ticketId);
    const comment = comments.find(c => c.id === commentId);
    if (!comment) throw new NotFoundException();
    return comment;
  }

  async addComment(ticketId: number, input: CreateCommentDto): Promise<Comment> {
    const ticket = await this.repo.findById(ticketId);
    if (!ticket) throw new NotFoundException();

    const author = this.users.find(input.authorId);
    if (!author) {
      throw new UnprocessableEntityException({
        message: 'Дані не відповідають вимогам',
        errors: [{ field: 'authorId', message: 'Автора не знайдено' }]
      });
    }

    return this.repo.addComment({
      ticketId,
      authorId: input.authorId,
      text: input.text,
      createdAt: this.clock.now().toISOString(),
    });
  }
}