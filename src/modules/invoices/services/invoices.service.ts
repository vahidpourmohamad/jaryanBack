import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { CreateInvoiceDto } from '../dto/create-invoice.dto';
import { InvoiceFilterService } from './invoice-filter.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Invoice } from '../entities/invoice.entity';
import { InvoiceFiltersDto } from '../dto/invoice-filters.dto';
import { InvoiceItem } from '../entities/invoice-item.entity';
import { UpdateInvoiceDto } from '../dto/update-invoice.dto';
import { InvoiceAdjustment } from '../entities/invoice-adjustment.entity';
import { InvoiceSalesperson } from '../entities/invoice-salesperson.entity';
import { Console } from 'node:console';

@Injectable()
export class InvoiceService {
  constructor(private readonly dataSource: DataSource ,
    private invoiceFilterService: InvoiceFilterService,
    @InjectRepository(Invoice) private invoiceRepository: Repository<Invoice>, 
     @InjectRepository(InvoiceAdjustment) private invoiceAdjustmentRepository: Repository<InvoiceAdjustment>,
     @InjectRepository(InvoiceSalesperson) private invoiceSalespersonRepository: Repository<InvoiceSalesperson>,
     
     @InjectRepository(InvoiceItem) private invoiceItemRepository: Repository<InvoiceItem>,) {}

  /**
   * ثبت فاکتور جدید با فراخوانی تابع PostgreSQL
   */
  async create(dto: CreateInvoiceDto, companyId: string, userId: string,fisicalId:string): Promise<any> {
    const payload = {
      company_id: companyId,
      fisicalId:fisicalId,
      ...dto,
      created_by: userId,
    };

 console.log('Payload for process_invoice:'+ JSON.stringify(payload)); // Debugging line
    const rawResult = await this.dataSource.query(
      `SELECT * FROM process_invoice($1::jsonb)`,
      [JSON.stringify(payload)],
    );

    const result = rawResult[0]?.process_invoice;
    const parsed = typeof result === 'string' ? JSON.parse(result) : result;

    if (!parsed?.success) {
      throw new BadRequestException(parsed?.message || 'خطا در ثبت فاکتور');
    }

    return parsed;
  }
  async findAllFiltered(companyId: string, filtersDto: InvoiceFiltersDto,fisicalId:string) {
    const qb = this.invoiceRepository.createQueryBuilder('invoice')
      .leftJoinAndSelect('invoice.party', 'party'); // برای نمایش نام شخص

    this.invoiceFilterService.applyFilters(qb, filtersDto, companyId,fisicalId);

    const sortBy = filtersDto.sortBy || 'created_at';
    const sortOrder = filtersDto.sortOrder || 'DESC';
    qb.orderBy(`invoice.${sortBy}`, sortOrder);

    const page = filtersDto.page || 1;
    const limit = filtersDto.limit || 20;
    qb.skip((page - 1) * limit).take(limit);

    const [items, total] = await qb.getManyAndCount();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }


async getInvoiceAdjustments(invoiceId: string): Promise<InvoiceAdjustment[]> {
  return this.invoiceAdjustmentRepository.find({
    where: { invoice_id: invoiceId, is_enabled: true },
  });
}


async getInvoiceSalespersons(invoiceId: string): Promise<InvoiceSalesperson[]> {
  return this.invoiceSalespersonRepository.find({
    where: { invoice_id: invoiceId, is_enabled: true },
  });
}



 async findInvoiceItemsByInvoiceId(
    invoiceId: string,
    companyId: string,
  ): Promise<InvoiceItem[]> {
    const invoiceItems = await this.invoiceItemRepository
      .createQueryBuilder('p')
      .where('p.invoice_id = :invoiceId', { invoiceId })

     
      .andWhere('p.is_enabled = :enabled', { enabled: true })
      .getMany();

    if (!invoiceItems) {
      throw new NotFoundException('Invoice items not found');
    }

    return invoiceItems;
  }
// invoice.service.ts (متد updateInvoice)
async updateInvoice(id: string, updateDto: UpdateInvoiceDto, companyId: string, userId: string) {
  // بررسی وجود فاکتور
  const existingInvoice = await this.findOne(id, companyId);
  if (!existingInvoice) {
    throw new NotFoundException('فاکتور یافت نشد');
  }

  // ترکیب داده‌ها و ارسال به تابع SQL
  const payload = {
    party_id: updateDto.party_id,
    date: updateDto.date,
    due_date: updateDto.due_date,
    description: updateDto.description,
    notes: updateDto.notes,
    discount_percent: updateDto.discount_percent,
    discount_amount: updateDto.discount_amount,
    transport_fee: updateDto.transport_fee,
    vat_rate: updateDto.vat_rate,
    items: updateDto.items?.map(item => ({
      product_id: item.product_id,
      warehouse_id: item.warehouse_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
      discount: item.discount,
      vat_rate: item.vat_rate,
      vat: item.vat,
      description: item.description,
    })) || [],
  };

  const rawResult = await this.dataSource.query(
    `SELECT update_invoice_v2($1::uuid, $2::jsonb, $3::uuid) AS result`,
    [id, JSON.stringify(payload), userId],
  );

  const result = rawResult[0]?.result;
  const parsed = typeof result === 'string' ? JSON.parse(result) : result;

  if (!parsed?.success) {
    throw new BadRequestException(parsed?.message || 'خطا در ویرایش فاکتور');
  }

  // خروجی نهایی با فرمت خواسته‌شده
  return {
    oldInvoiceId: id,
    newInvoiceId: parsed.new_invoice_id,
    oldJournalEntryId: parsed.old_journal_entry_id,
    newJournalEntryId: parsed.new_journal_entry_id,
    entryNumber: parsed.entry_number,
    invoiceNumber: parsed.invoice_number,
    totalAmount: parsed.total_amount,
    message: parsed.message,
  };
}


async deleteInvoice(
  id: string,
  companyId: string,
  userId: string,
): Promise<any> {
  // بررسی تعلق فاکتور به شرکت
  const existing = await this.findOne(id, companyId);
  if (!existing) {
    throw new NotFoundException('فاکتور یافت نشد');
  }

  const result = await this.dataSource.query(
    `SELECT delete_invoice_physical($1::uuid, $2::uuid) as result`,
    [id, userId],
  );

  const response = result[0]?.result;

  if (!response?.success) {
    throw new BadRequestException(
      response?.message || 'خطا در حذف فاکتور',
    );
  }

  return { message: response.message };
}

async findOne(id: string, companyId: string): Promise<any> {
  const result = await this.dataSource.query(
    `SELECT * FROM invoices 
     WHERE id = $1 AND company_id = $2 AND is_enabled = true`,
    [id, companyId],
  );

  if (!result.length) {
    throw new NotFoundException('فاکتور یافت نشد');
  }

  return result[0];
}

async findInvoiceItems(invoiceId: string, companyId: string): Promise<any[]> {
  return this.dataSource.query(
    `SELECT ii.* FROM invoice_items ii
     JOIN invoices i ON i.id = ii.invoice_id
     WHERE ii.invoice_id = $1 
       AND i.company_id  = $2
       AND ii.is_enabled = true`,
    [invoiceId, companyId],
  );
}
}