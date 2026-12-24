import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ _id: false })
export class UserProfile {
  @Prop()
  bio?: string;

  @Prop()
  location?: string;

  @Prop()
  avatarUrl?: string;
}
export const UserProfileSchema = SchemaFactory.createForClass(UserProfile);

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ type: UserProfileSchema, default: {} })
  profile: UserProfile;

  @Prop({ type: [String], default: [] })
  skills: string[];
}
export const UserSchema = SchemaFactory.createForClass(User);
