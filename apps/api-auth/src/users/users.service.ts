import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/users.schema';
import { RegisterDto } from '@app/dto';
import { UpdateProfileDto } from '@app/dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) { }

  async create(registerDto: RegisterDto): Promise<User> {
    const { email, password, username } = registerDto;

    // Check if user already exists
    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = new this.userModel({
      email,
      password: hashedPassword,
      username,
      isActive: true, // Set to false if email verification is required
      isEmailVerified: false,
    });

    return user.save();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async updateRefreshToken(userId: string, refreshToken: string | null): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, { refreshToken });
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<User> {
    const user = await this.userModel.findByIdAndUpdate(
      userId,
      updateProfileDto,
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateLastLogin(userId: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(userId, { lastLoginAt: new Date() });
  }

  async validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  async activateUser(activationToken: string): Promise<User> {
    const user = await this.userModel.findOne({
      activationToken,
      activationTokenExpiresAt: { $gt: new Date() },
    });

    if (!user) {
      throw new NotFoundException('Invalid or expired activation token');
    }

    user.isEmailVerified = true;
    user.isActive = true;
    user.activationToken = undefined;
    user.activationTokenExpiresAt = undefined;

    return user.save();
  }

  async getUserStats(): Promise<{ total: number; active: number; verified: number }> {
    const [total, active, verified] = await Promise.all([
      this.userModel.countDocuments(),
      this.userModel.countDocuments({ isActive: true }),
      this.userModel.countDocuments({ isEmailVerified: true }),
    ]);

    return { total, active, verified };
  }
}