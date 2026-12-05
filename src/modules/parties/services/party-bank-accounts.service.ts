import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { PartyBankAccount } from '../entities/party-bank-account.entity';
import { CreatePartyBankAccountDto } from '../dto/create-party-bank-account.dto';
import { UpdatePartyBankAccountDto } from '../dto/update-party-bank-account.dto';

@Injectable()
export class PartyBankAccountsService {
  constructor(
    @InjectRepository(PartyBankAccount)
    private bankAccountRepository: Repository<PartyBankAccount>,
    private dataSource: DataSource,
  ) {}

  async create(createDto: CreatePartyBankAccountDto, userId: string): Promise<PartyBankAccount> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Validate party exists
      const party = await queryRunner.manager.query(
        `SELECT id, company_id FROM parties WHERE id = $1 AND is_enabled = true`,
        [createDto.party_id],
      );
      if (!party.length) {
        throw new NotFoundException('Party not found');
      }

      // If this account is default, unset other defaults for this party
      if (createDto.is_default) {
        await queryRunner.manager.update(
          PartyBankAccount,
          { party_id: createDto.party_id, is_default: true },
          { is_default: false },
        );
      }

      const bankAccount = this.bankAccountRepository.create({
        ...createDto,
        created_by: userId,
        is_enabled: true,
      });

      const saved = await queryRunner.manager.save(bankAccount);
      await queryRunner.commitTransaction();
      return this.findOne(saved.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(partyId?: string): Promise<PartyBankAccount[]> {
    const query = this.bankAccountRepository
      .createQueryBuilder('b')
      .where('b.is_enabled = :enabled', { enabled: true });

    if (partyId) {
      query.andWhere('b.party_id = :partyId', { partyId });
    }

    return query.getMany();
  }

  async findOne(id: string): Promise<PartyBankAccount> {
    const bankAccount = await this.bankAccountRepository
      .createQueryBuilder('b')
      .where('b.id = :id', { id })
      .andWhere('b.is_enabled = :enabled', { enabled: true })
      .leftJoinAndSelect('b.party', 'party')
      .getOne();

    if (!bankAccount) {
      throw new NotFoundException('Party bank account not found');
    }

    return bankAccount;
  }

  async findByParty(partyId: string): Promise<PartyBankAccount[]> {
    return this.bankAccountRepository
      .createQueryBuilder('b')
      .where('b.party_id = :partyId', { partyId })
      .andWhere('b.is_enabled = :enabled', { enabled: true })
      .getMany();
  }

  async getDefaultAccount(partyId: string): Promise<PartyBankAccount | null> {
    return this.bankAccountRepository.findOne({
      where: { party_id: partyId, is_default: true, is_enabled: true },
    });
  }

  async update(
    id: string,
    updateDto: UpdatePartyBankAccountDto,
    userId: string,
  ): Promise<PartyBankAccount> {
    const bankAccount = await this.findOne(id);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // If setting as default, unset other defaults
      if (updateDto.is_default) {
        await queryRunner.manager.update(
          PartyBankAccount,
          { party_id: bankAccount.party_id, is_default: true },
          { is_default: false },
        );
      }

      await queryRunner.manager.update(PartyBankAccount, id, {
        ...updateDto,
        updated_by: userId,
        updated_at: new Date(),
      });

      await queryRunner.commitTransaction();
      return this.findOne(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: string, userId: string): Promise<void> {
    await this.findOne(id);
    await this.bankAccountRepository.update(id, {
      is_enabled: false,
      updated_by: userId,
      updated_at: new Date(),
    });
  }
}