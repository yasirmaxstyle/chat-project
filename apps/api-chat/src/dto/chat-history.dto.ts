import { IsOptional, Min } from "class-validator";
import { Transform } from "class-transformer";

export class ChatHistoryDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Transform(({ value }) => parseInt(value))
  @Min(1)
  limit?: number = 50;
}