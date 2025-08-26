import { IsNotEmpty, IsString, IsMongoId } from "class-validator";

export class SendMessageDto {
  @IsNotEmpty()
  @IsMongoId()
  receiverId!: string

  @IsNotEmpty()
  @IsString()
  message!: string
}