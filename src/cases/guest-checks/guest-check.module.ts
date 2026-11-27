import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { GuestCheck } from "./guest-check.entity";
import { GuestCheckController } from "./guest-check.controller";
import { GuestCheckService } from "./guest-check.service";
import { Spot } from "../spots/spot.entity";
import { Order } from "../orders/entities/order-entity";

@Module({
    imports: [TypeOrmModule.forFeature([Spot, GuestCheck, Order])],
    controllers: [GuestCheckController],
    providers: [GuestCheckService],
    exports: [GuestCheckService]
})
export class GuestCheckModule {}
