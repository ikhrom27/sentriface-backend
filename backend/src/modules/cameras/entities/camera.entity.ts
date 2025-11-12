import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity({name: 'cameras'})
export class Camera {
    @PrimaryGeneratedColumn('increment')
    id: number;

    @Index()
    @Column({type: 'varchar', length: 255})
    name: string;

    @Column({type: 'text'})
    rstp_url: string;

    @Column({type: 'text', nullable: true})
    location: string | null;

    @Index()
    @Column({ type: 'varchar', length: 20, default: 'active'})
    status: string

    @CreateDateColumn({type: 'timestamptz'})
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamptz'})
    updated_at: Date;
}
