import { IsEmail, IsEnum } from 'class-validator';
import { UserRole } from '@fnd/domain';

export class CreateInviteDto {
  @IsEmail()
  email!: string;

  @IsEnum(UserRole)
  role!: UserRole;
}
