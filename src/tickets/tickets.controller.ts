import { Controller, Get, Post, Delete, Param, Query, Body, HttpCode, ParseIntPipe, Res, Patch } from '@nestjs/common';
import type { Response } from 'express';
import { TicketsService } from './tickets.service.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import { TicketsQueryDto } from './dto/tickets-query.dto.js';
import { ChangeStatusDto } from './dto/change-status.dto.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { PageQueryDto } from '../common/page.js';

@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get()
  findAll(@Query() query: TicketsQueryDto) {
    return this.ticketsService.findAll(query);
  }

  @Get(':ticketId')
  findOne(@Param('ticketId', ParseIntPipe) ticketId: number) {
    return this.ticketsService.findOne(ticketId);
  }

  @Post()
  async create(@Body() input: CreateTicketDto, @Res({ passthrough: true }) res: Response) {
    const ticket = await this.ticketsService.create(input);
    res.location(`/api/v1/tickets/${ticket.id}`);
    return ticket;
  }

  @Patch(':ticketId')
  update(
    @Param('ticketId', ParseIntPipe) ticketId: number,
    @Body() patch: UpdateTicketDto
  ) {
    return this.ticketsService.update(ticketId, patch);
  }

  @Post(':ticketId/status')
  @HttpCode(200)
  changeStatus(
    @Param('ticketId', ParseIntPipe) ticketId: number,
    @Body() input: ChangeStatusDto
  ) {
    return this.ticketsService.changeStatus(ticketId, input);
  }

  @Delete(':ticketId')
  @HttpCode(204)
  remove(@Param('ticketId', ParseIntPipe) ticketId: number) {
    return this.ticketsService.remove(ticketId);
  }

  // === Коментарі ===
  @Get(':ticketId/comments')
  getComments(
    @Param('ticketId', ParseIntPipe) ticketId: number,
    @Query() query: PageQueryDto
  ) {
    return this.ticketsService.getComments(ticketId, query);
  }

  @Get(':ticketId/comments/:commentId')
  getComment(
    @Param('ticketId', ParseIntPipe) ticketId: number,
    @Param('commentId', ParseIntPipe) commentId: number
  ) {
    return this.ticketsService.getComment(ticketId, commentId);
  }

  @Post(':ticketId/comments')
  async addComment(
    @Param('ticketId', ParseIntPipe) ticketId: number,
    @Body() input: CreateCommentDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const comment = await this.ticketsService.addComment(ticketId, input);
    res.location(`/api/v1/tickets/${ticketId}/comments/${comment.id}`);
    return comment;
  }
}