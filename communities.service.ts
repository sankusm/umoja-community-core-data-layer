import {
  ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { rethrowMongoError } from '../../common/mongoose-errors';
import { User, UserDocument } from '../users/schemas/user.schema';
import { CreateCommunityDto } from './dto/create-community.dto';
import { JoinCommunityDto } from './dto/join-community.dto';
import { Community, CommunityDocument } from './schemas/community.schema';
import { Membership, MembershipDocument } from './schemas/membership.schema';

function makeSlug(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name) private readonly communityModel: Model<CommunityDocument>,
    @InjectModel(Membership.name) private readonly membershipModel: Model<MembershipDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async findAll(search?: string): Promise<Community[]> {
    const filter = search?.trim()
      ? { name: { $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }
      : {};
    return this.communityModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<Community> {
    const community = await this.communityModel.findById(id).exec();
    if (!community) throw new NotFoundException(`Community with ID "${id}" was not found`);
    return community;
  }

  async create(dto: CreateCommunityDto): Promise<Community> {
    const user = await this.userModel.findById(dto.userId).exec();
    if (!user) throw new NotFoundException(`User with ID "${dto.userId}" was not found`);

    try {
      const community = await this.communityModel.create({
        name: dto.name,
        description: dto.description,
        type: dto.type,
        slug: makeSlug(dto.name),
      });
      await this.membershipModel.create({
        userId: new Types.ObjectId(dto.userId),
        communityId: community._id,
        role: 'admin',
      });
      return community;
    } catch (error) {
      rethrowMongoError(error);
    }
  }

  async join(id: string, dto: JoinCommunityDto): Promise<Membership> {
    const [community, user] = await Promise.all([
      this.communityModel.findById(id).exec(),
      this.userModel.findById(dto.userId).exec(),
    ]);
    if (!community) throw new NotFoundException(`Community with ID "${id}" was not found`);
    if (!user) throw new NotFoundException(`User with ID "${dto.userId}" was not found`);

    try {
      return await this.membershipModel.create({
        userId: new Types.ObjectId(dto.userId),
        communityId: community._id,
        role: 'member',
      });
    } catch (error) {
      rethrowMongoError(error);
    }
  }
}
