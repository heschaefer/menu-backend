
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindOptionsWhere, Repository } from "typeorm";
import { CreateOrderDto, CreateOrderItemDto } from "./dto/create-order";
import { Order, OrderStatus } from "./entities/order-entity";
import { OrderItem } from "./entities/order-item.entity";
import { GuestCheckService } from "../guest-checks/guest-check.service";
import { ProductService } from "../products/product.service";
import { UpdateOrderStatusDto } from "./dto/update-order-status";
import { GuestCheckStatus } from "../guest-checks/guest-check.entity";

export interface OrderFilters {
    guestCheckId?: string;
    guestCheckStatus?: GuestCheckStatus;
}

@Injectable()
export class OrderService {
    constructor(
        private readonly guestCheckService: GuestCheckService,
        private readonly productService: ProductService,
        @InjectRepository(Order)
        private readonly orderRepository: Repository<Order>,
        @InjectRepository(OrderItem)
        private readonly orderItemRepository: Repository<OrderItem>
    ){}

    findAll(filters: OrderFilters = {}): Promise<Order[]> {
        const where: FindOptionsWhere<Order> = {};

        if (filters.guestCheckId || filters.guestCheckStatus) {
            where.guestCheck = {
                ...(filters.guestCheckId && { id: filters.guestCheckId }),
                ...(filters.guestCheckStatus && { status: filters.guestCheckStatus })
            };
        }

        return this.orderRepository.find({
            where,
            relations: {
                guestCheck: { spot: true },
                items: { product: true }
            },
            order: { createdAt: 'ASC' }
        });
    }

    async findOne(id: string): Promise<Order> {
        const order = await this.orderRepository.findOne({
            where: { id },
            relations: {
                guestCheck: { spot: true },
                items: { product: true }
            }
        });

        if (!order) {
            throw new NotFoundException('Pedido não encontrado!');
        }

        return order;
    }

    // Transições livres: qualquer status pode ir para qualquer outro
    async updateStatus(id: string, dto: UpdateOrderStatusDto): Promise<Order> {
        if (!Object.values(OrderStatus).includes(dto.status)) {
            throw new BadRequestException(
                `Status inválido. Use: ${Object.values(OrderStatus).join(', ')}`
            );
        }

        await this.findOne(id); // garante que o pedido existe (404 se não existir)
        await this.orderRepository.update(id, { status: dto.status });

        return this.findOne(id);
    }

    private async prepareItems(dto: CreateOrderItemDto): Promise<OrderItem>{
        const product = await this.productService.findOne(dto.productId);
        const price = Number(product.price);
        const subtotal = dto.quantity * price;
        return this.orderItemRepository.create({
            product,
            quantity: dto.quantity,
            price,
            subtotal
        });
    }

    async create(dto: CreateOrderDto): Promise<Order> {
        const guestCheck = await this.guestCheckService.findOrCreateOpened(dto.spotId);

        const items: OrderItem[] = [];
        let total = 0;
        for (const itemDto of dto.items){
            const item = await this.prepareItems(itemDto);
            items.push(item);
            total += Number(item.subtotal);
        }
        const order = this.orderRepository.create(
            {
                guestCheck,
                status: OrderStatus.NEW,
                total,
                items
            }
        )
        return this.orderRepository.save(order);
    }
}
