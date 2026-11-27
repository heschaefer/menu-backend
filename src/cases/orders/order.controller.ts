import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from "@nestjs/common";
import { OrderService } from "./order.service";
import { CreateOrderDto } from "./dto/create-order";
import { UpdateOrderStatusDto } from "./dto/update-order-status";
import { Order } from "./entities/order-entity";
import { GuestCheckStatus } from "../guest-checks/guest-check.entity";


@Controller('orders')
export class OrderController {
    constructor(
        private readonly service: OrderService
    ){}

    @Post()
    create(@Body() dto: CreateOrderDto): Promise<Order>{
        return this.service.create(dto);
    }

    // GET /orders                          -> todos os pedidos
    // GET /orders?guestCheckId=<uuid>      -> pedidos de uma comanda
    // GET /orders?guestCheckStatus=open    -> pedidos das comandas abertas (usado no Kanban)
    @Get()
    findAll(
        @Query('guestCheckId') guestCheckId?: string,
        @Query('guestCheckStatus') guestCheckStatus?: GuestCheckStatus
    ): Promise<Order[]>{
        return this.service.findAll({ guestCheckId, guestCheckStatus });
    }

    @Get(':id')
    findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Order> {
        return this.service.findOne(id);
    }

    @Patch(':id/status')
    updateStatus(
        @Param('id', ParseUUIDPipe) id : string,
        @Body() dto: UpdateOrderStatusDto
    ): Promise<Order>{
        return this.service.updateStatus(id, dto);
    }
}
