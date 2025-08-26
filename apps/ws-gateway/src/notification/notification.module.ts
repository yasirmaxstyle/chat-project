import { Module } from "@nestjs/common";
import { NotificationController } from "./notification.controller";
import { ChatGatewayModule } from "../chat/chat-gateway.module";

@Module({
  imports: [ChatGatewayModule],
  controllers: [NotificationController]
})
export class NotificationModule { }