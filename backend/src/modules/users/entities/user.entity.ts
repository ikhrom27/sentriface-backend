import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity({ name: 'users'})
export class User {
    @PrimaryGeneratedColumn('increment')
    id: number;

    @Index()
    @Column({ type: 'varchar', length: 255})
    name: string;

    @Index({ unique: true })
    @Column( {type: 'varchar', length: 255})
    email: string;

    @Column({ type: 'text'})
    password_hash: string;

    @Column({type: 'varchar', length: 50, default: 'operator'})
    role: string;

    @CreateDateColumn({ type: 'timestamptz'})
    created_at: Date;

    @UpdateDateColumn({ type: 'timestamptz'})
    updated_at: Date;
}
