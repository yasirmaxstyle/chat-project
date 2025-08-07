import { Injectable, ConflictException, UnauthorizedException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { JwtService } from "@nestjs/jwt";
import { Model } from "mongoose";
import * as bcrypt from "bcryptjs";
import { User, UserDocument } from "./user/schemas/user.schema";
import { RegisterDto } from "./dto/register.dto";
import { JwtPayload } from "./interfaces/jwt-payload.interface";


@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwtService: JwtService,
  ) { }

  async register(registerDto: RegisterDto) {
    const { email, password, username } = registerDto;

    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) {
      throw new ConflictException('User with this email already exists.');
    }

    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const user = new this.userModel({
      email,
      password: hashedPassword,
      username,
    });

    await user.save();

    return {
      message: "User registered successfully",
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
      access_token: this.jwtService.sign(payload),
      user: {
        id: user._id!,
        email: user.email,
        username: user.username,
      }
    }
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userModel.findOne({ email })

    if (user && await bcrypt.compare(password, user.password)) {
      const { password, ...result } = user.toObject();
      return result
    }

    return null;
  }

  async findById(id: string): Promise<User> {
    return this.userModel.findById(id).select('-password');
  }

  async validateToken(token: string): Promise<User> {
    try {
      const payload = this.jwtService.verify(token);
      const user = await this.findById(payload.sub);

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