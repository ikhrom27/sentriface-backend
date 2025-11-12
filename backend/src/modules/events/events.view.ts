import { ViewEntity, ViewColumn } from "typeorm";


@ViewEntity({ name: 'events_view' })
export class EventView {
    @ViewColumn() id: number;
    @ViewColumn() camera_id: number;
    @ViewColumn() user_id: number | null;
    @ViewColumn() similarity: number | null;
    @ViewColumn() ts: Date;
    @ViewColumn() snapshot_path: string | null
    @ViewColumn() metadata: any
}