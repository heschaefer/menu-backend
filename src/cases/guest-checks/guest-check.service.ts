import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { GuestCheck, GuestCheckStatus } from './guest-check.entity';
import { CreateGuestCheckDto } from './dto/create-guest-check';
import { Spot } from '../spots/spot.entity';
import { Order } from '../orders/entities/order-entity';

// Comanda + valor total acumulado (soma do total de todos os pedidos dela)
export type GuestCheckWithTotal = GuestCheck & { total: number };

@Injectable()
export class GuestCheckService {

    constructor(
        @InjectRepository(GuestCheck)
        private readonly GuestCheckRepository: Repository<GuestCheck>,

        @InjectRepository(Spot)
        private readonly spotRepository: Repository <Spot>,

        @InjectRepository(Order)
        private readonly orderRepository: Repository<Order>
    )
        {

    }

    async findAll(status?: GuestCheckStatus): Promise<GuestCheckWithTotal[]> {
        if (status && !Object.values(GuestCheckStatus).includes(status)) {
            throw new BadRequestException(
                `Status inválido. Use: ${Object.values(GuestCheckStatus).join(', ')}`
            );
        }

        const guestChecks = await this.GuestCheckRepository.find({
            where: status ? { status } : {},
            relations: { spot: true },
            order: { createdAt: 'DESC' }
        });

        return this.attachTotals(guestChecks);
    }

    async findOneWithTotal(id: string): Promise<GuestCheckWithTotal> {
        const guestCheck = await this.GuestCheckRepository.findOne({
            where: { id },
            relations: { spot: true }
        });

        if (!guestCheck) {
            throw new NotFoundException('Comanda não encontrada!');
        }

        const [withTotal] = await this.attachTotals([guestCheck]);
        return withTotal;
    }

    // Busca os pedidos das comandas e soma o total de cada uma
    private async attachTotals(guestChecks: GuestCheck[]): Promise<GuestCheckWithTotal[]> {
        if (guestChecks.length === 0) {
            return [];
        }

        const orders = await this.orderRepository.find({
            where: { guestCheck: { id: In(guestChecks.map((g) => g.id)) } },
            relations: { guestCheck: true }
        });

        return guestChecks.map((guestCheck) => {
            const total = orders
                .filter((order) => order.guestCheck.id === guestCheck.id)
                .reduce((sum, order) => sum + Number(order.total), 0);

            return { ...guestCheck, total };
        });
    }

    async create(dto: CreateGuestCheckDto): Promise<GuestCheck> {

        // Regra #1: Não se abre comanda em mesa inexistente
        const spot = await this.spotRepository.findOneBy({
            id: dto.spotId,
            active: true
        });

        if (!spot) {
            throw new NotFoundException('Não foi encontrada uma mesa ativa com este ID');
        }

        // Regra #2: Não se abre comanda em mesa com comanda aberta.
        const opened = await this.GuestCheckRepository.exists({
            where: { spot : { id: dto.spotId}, status: GuestCheckStatus.OPENED}
        });
        if (opened) {
            throw new ConflictException('A mesa já possui uma comanda em aberto');
        }

        // Se chegou aqui deu certo, vai gravar o registro
        const GuestCheck = this.GuestCheckRepository.create({
            spot,
            status: GuestCheckStatus.OPENED
        })

        return this.GuestCheckRepository.save(GuestCheck)
    }

    async findOne(id: string): Promise<GuestCheck>{
            const GuestCheck = await this.GuestCheckRepository.findOneBy({ id })

            if(!GuestCheck) {
                throw new NotFoundException('Comanda não encontrada!');
            }

            return GuestCheck;
        }

    async close(id: string): Promise<GuestCheck> {
        const guestCheck = await this.findOne(id);

        //Regra #1: Só posso fechar uma comanda aberta
        if(guestCheck?.status === GuestCheckStatus.CLOSED) {
            throw new BadRequestException('A comanda já está fechada');
        }

        //Regra #2: Não posso fechar uma comanda com pedidos que já foram entregues
        //TO_DO: IMPLEMENTAR DEPOIS, DÍVIDA TÉCNICA.

        // Se chegou aqui deu certo!
        guestCheck.status = GuestCheckStatus.CLOSED;

        return this.GuestCheckRepository.save(guestCheck);
    }


    findOpenedBySpotId(spotId: string): Promise<GuestCheck | null> {
        return this.GuestCheckRepository.findOne({
            where: {
                spot: { id: spotId },
                status: GuestCheckStatus.OPENED
            },
            relations:{spot: true}
        })
    }

    async findOrCreateOpened(spotId: string): Promise<GuestCheck> {
        const opened = await this.findOpenedBySpotId(spotId);
        if (opened) {
            return opened;
        }
        return this.create({ spotId });
    }

}
