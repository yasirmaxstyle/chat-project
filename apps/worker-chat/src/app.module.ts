import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { ChatModule } from "./chat/chat.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGO_URL || 'mongodb://localhost:27017/youapp'),
    ClientsModule.register([
      {
        name: 'WS_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.WS_HOST || 'localhost',
          port: parseInt(process.env.WS_PORT || '3004'),
        },
      },
    ]),
    ChatModule,
  ]
})
export class AppModule { }