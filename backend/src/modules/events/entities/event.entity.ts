import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: 'events'})
export class EventParent {
    @PrimaryGeneratedColumn('increment')
    id: number;

    @Column({type: 'bigint'})
    camera_id: number;

    @Column({ type: 'bigint', nullable: true})
    user_id: number | null;

    @Column({ type: 'real', nullable: true})
    similarity: number | null;

    @CreateDateColumn({ type: 'timestamptz'})
    ts: Date

    @Column({ type: 'text', nullable: true})
    snapshot_path: string | null

    @Column({ type: 'jsonb', nullable: true})
    metadata: Record<string, any> | null
}


