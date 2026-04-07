import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

export type UserDocument = User & Document;

@Schema({
  timestamps: true,
  collection: 'users',
})
export class User {
  _id?: string;

  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    type: String
  })
  email!: string;

  @Prop({ required: true })
  password!: string;

  @Prop({ required: true })
  username!: string;

  @Prop({ default: true })
  isActive!: boolean;

  @Prop({ default: false })
  isEmailVerified!: boolean;

  @Prop()
  activationToken?: string;

  @Prop()
  activationTokenExpiresAt?: Date;

  @Prop()
  refreshToken?: string;

  @Prop()
  lastLoginAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User)