import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventParent } from './entities/event.entity.js';
import { EventView } from './events.view.js';


@Module({
  imports: [TypeOrmModule.forFeature([EventParent, EventView])],
  controllers: [],
  providers: [],
  exports: [TypeOrmModule]
})
export class EventsModule {}
