import { Injectable, ConflictException, UnauthorizedException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { JwtService } from "@nestjs/jwt";
import { Model } from "mongoose";
import * as bcrypt from "bcryptjs";
import { User, UserDocument } from "../users/schemas/users.schema";
import { RegisterDto } from "../dto/register.dto";
import { JwtPayload } from "../interfaces/jwt-payload.interface";
import { UsersService } from "../users/users.service";


@Injectable()
export class AuthService {
  constructor(
    // @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly userService: UsersService,
    private readonly jwtService: JwtService,
  ) { }

  async register(registerDto: RegisterDto) {
    const user = await this.userService.create(registerDto);

    const payload: JwtPayload = {
      sub: user._id!.toString(),
      email: user.email,
      username: user.username,
    };

    return {
      message: "User registered successfully",
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user._id,
        email: user.email,
        username: user.username
      }
    }
  }

  async login(user: User) {
    const payload: JwtPayload = {
      sub: user._id!.toString(),
      email: user.email,
      username: user.username,
    };

    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user._id!,
        email: user.email,
        username: user.username,
      }
    }
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userService.findByEmail(email)

    if (user && await bcrypt.compare(password, user.password)) {
      const { password, ...result } = user.toObject();
      return result
    }

    return null;
  }

  async validateToken(token: string): Promise<User> {
    try {
      const payload = this.jwtService.verify(token);
      const user = await this.userService.findById(payload.sub);

      if (!user?.isActive) {
        throw new UnauthorizedException("invalid token");
      }

      return user
    } catch (error) {
      console.error("JWT Validation failed:", error);
      throw new UnauthorizedException("invalid token");
    }
  }
}