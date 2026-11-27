// Ao omitir, se torna public. Export faz ser visível em todo o projeto

import { Category } from '../categories/category.entity';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Product {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({length: 60, nullable: false})
    name: string;

    @Column({type: 'boolean', default: true})
    active: boolean;

    @Column({type: 'text', nullable: true})
    description?: string | null;

    @Column({type:'numeric', precision: 10, scale: 2 })
    price: number;

    @Column({type: 'text', nullable: true})
    picture?: string | null;

    // Indicador de prato vegetariano
    @Column({type: 'boolean', default: false})
    vegetarian: boolean;

    // Indicador de novidade no cardápio
    @Column({name: 'is_new', type: 'boolean', default: false})
    isNew: boolean;

    // Ao excluir a categoria, o produto fica sem categoria (em vez de dar erro de FK)
    @ManyToOne(()=> Category, {nullable: true, onDelete: 'SET NULL'})
    @JoinColumn({name: 'category_id'})
    category: Category | null;


}
