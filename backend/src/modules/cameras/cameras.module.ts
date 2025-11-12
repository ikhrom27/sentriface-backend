import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Camera } from './entities/camera.entity.js';


@Module({
  imports: [TypeOrmModule.forFeature([Camera])],
  controllers: [],
  providers: [],
  exports: [TypeOrmModule]
})
export class CamerasModule {}
