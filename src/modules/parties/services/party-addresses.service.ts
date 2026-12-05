import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { PartyAddress } from '../entities/party-address.entity';
import { CreatePartyAddressDto } from '../dto/create-party-address.dto';
import { UpdatePartyAddressDto } from '../dto/update-party-address.dto';

@Injectable()
export class PartyAddressesService {
  constructor(
    @InjectRepository(PartyAddress)
    private addressRepository: Repository<PartyAddress>,
    private dataSource: DataSource,
  ) {}

  async create(createDto: CreatePartyAddressDto, userId: string): Promise<PartyAddress> {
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

      // If this address is default, unset other defaults for this party
      if (createDto.is_default) {
        await queryRunner.manager.update(
          PartyAddress,
          { party_id: createDto.party_id, is_default: true },
          { is_default: false },
        );
      }

      const address = this.addressRepository.create({
        ...createDto,
        created_by: userId,
        is_enabled: true,
      });

      const saved = await queryRunner.manager.save(address);
      await queryRunner.commitTransaction();
      return this.findOne(saved.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(partyId?: string): Promise<PartyAddress[]> {
    const query = this.addressRepository
      .createQueryBuilder('a')
      .where('a.is_enabled = :enabled', { enabled: true });

    if (partyId) {
      query.andWhere('a.party_id = :partyId', { partyId });
    }

    return query.getMany();
  }

  async findOne(id: string): Promise<PartyAddress> {
    const address = await this.addressRepository
      .createQueryBuilder('a')
      .where('a.id = :id', { id })
      .andWhere('a.is_enabled = :enabled', { enabled: true })
      .leftJoinAndSelect('a.party', 'party')
      .getOne();

    if (!address) {
      throw new NotFoundException('Party address not found');
    }

    return address;
  }

  async findByParty(partyId: string): Promise<PartyAddress[]> {
    return this.addressRepository
      .createQueryBuilder('a')
      .where('a.party_id = :partyId', { partyId })
      .andWhere('a.is_enabled = :enabled', { enabled: true })
      .getMany();
  }

  async getDefaultAddress(partyId: string): Promise<PartyAddress | null> {
    return this.addressRepository.findOne({
      where: { party_id: partyId, is_default: true, is_enabled: true },
    });
  }

  async update(
    id: string,
    updateDto: UpdatePartyAddressDto,
    userId: string,
  ): Promise<PartyAddress> {
    const address = await this.findOne(id);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // If setting as default, unset other defaults
      if (updateDto.is_default) {
        await queryRunner.manager.update(
          PartyAddress,
          { party_id: address.party_id, is_default: true },
          { is_default: false },
        );
      }

      await queryRunner.manager.update(PartyAddress, id, {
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
    const address = await this.findOne(id);
    await this.addressRepository.update(id, {
      is_enabled: false,
      updated_by: userId,
      updated_at: new Date(),
    });
  }
}