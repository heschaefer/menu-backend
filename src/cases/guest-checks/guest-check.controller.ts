import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { GuestCheck, GuestCheckStatus } from './guest-check.entity';
import { GuestCheckService, GuestCheckWithTotal } from './guest-check.service';
import { CreateGuestCheckDto } from './dto/create-guest-check';

@Controller('guest-checks')
export class GuestCheckController  {
    constructor(private readonly service: GuestCheckService) {}

    // GET /guest-checks?status=open -> lista as comandas (com mesa e total acumulado)
    @Get()
    findAll(@Query('status') status?: GuestCheckStatus): Promise<GuestCheckWithTotal[]> {
        return this.service.findAll(status);
    }

    @Get(':id')
    findOne(@Param('id', ParseUUIDPipe) id: string): Promise<GuestCheckWithTotal> {
        return this.service.findOneWithTotal(id);
    }
    @Post()
    create(@Body() dto: CreateGuestCheckDto): Promise<GuestCheck> {
        return this.service.create(dto);
    }
    @Patch(':id')
    close(@Param('id', ParseUUIDPipe) id: string): Promise<GuestCheck> {
        return this.service.close(id);
    }
}
