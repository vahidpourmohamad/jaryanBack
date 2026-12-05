import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { StocktakeSession } from '../entities/stocktake-session.entity';
import { StocktakeSessionItem } from '../entities/stocktake-session-item.entity';
import {
  CreateStocktakeSessionDto,
  UpdateSessionItemDto,
  FinalizeStocktakeDto,
  AddSessionItemDto,
} from '../dto/stockTake/stocktake-session.dto';

@Injectable()
export class StocktakeService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(StocktakeSession)
    private sessionRepo: Repository<StocktakeSession>,
    @InjectRepository(StocktakeSessionItem)
    private itemRepo: Repository<StocktakeSessionItem>,
  ) {}

  // stocktake.service.ts
  async createSession(
    companyId: string,
    userId: string,
    dto: CreateStocktakeSessionDto,
  ) {
    // فقط یک رکورد خالی در جلسه ایجاد کن - بدون اقلام
    const session = this.sessionRepo.create({
      company_id: companyId,
      warehouse_id: dto.warehouse_id,
      category_id: dto.category_id || null,
      mode: dto.mode || 'batch',
      notes: dto.notes || null,
      created_by: userId,
      start_date: new Date(),
      status: 'in_progress',
    });

    const saved = await this.sessionRepo.save(session);

    // برگرداندن جلسه با اطلاعات کامل (اما بدون items - خالی)
    return {
      id: saved.id,
      warehouse_id: saved.warehouse_id,
      warehouse_name: null, // در صورت نیاز می‌توان با JOIN پر کرد
      category_id: saved.category_id,
      category_name: null,
      mode: saved.mode,
      status: saved.status,
      start_date: saved.start_date,
      end_date: saved.end_date,
      notes: saved.notes,
      items: [], // خیلی مهم: آرایه خالی
      total_items: 0,
      counted_items: 0,
    };
  }

  async addItemToSession(
  companyId: string,
  userId: string,
  sessionId: string,
  dto: AddSessionItemDto,
) {
  const session = await this.sessionRepo.findOne({
    where: { id: sessionId, company_id: companyId },
  });
  if (!session) throw new NotFoundException('جلسه یافت نشد');
  if (session.status !== 'in_progress') {
    throw new BadRequestException('این جلسه قابل ویرایش نیست');
  }

  // ۲. دریافت موجودی سیستم
  const [stockInfo] = await this.dataSource.query(
    `SELECT COALESCE(SUM(il.remaining_quantity), 0) as system_qty
     FROM inventory_layers il
     WHERE il.product_id = $1 
       AND il.warehouse_id = $2 
       AND il.company_id = $3
       AND il.remaining_quantity > 0 
       AND il.is_enabled = true`,
    [dto.product_id, session.warehouse_id, companyId],
  );

  const systemQty = parseFloat(stockInfo?.system_qty || '0');
  const countedQty = dto.is_not_found ? 0 : (dto.counted_quantity ?? 0);

  // ۳. محاسبه قیمت با منطق چندمنبعی (همانند process_stocktake)
  let unitCost = 0;

  if (systemQty > 0) {
    // میانگین وزنی لایه‌های موجود
    const [avgCost] = await this.dataSource.query(
      `SELECT ROUND(SUM(il.remaining_quantity * il.unit_cost) / SUM(il.remaining_quantity)) as unit_cost
       FROM inventory_layers il
       WHERE il.product_id = $1 
         AND il.warehouse_id = $2 
         AND il.company_id = $3
         AND il.remaining_quantity > 0 
         AND il.is_enabled = true`,
      [dto.product_id, session.warehouse_id, companyId],
    );
    unitCost = parseInt(avgCost?.unit_cost || '0', 10);
  }

  if (unitCost <= 0) {
    // آخرین قیمت خرید از تراکنش‌های قبلی
    const [lastCost] = await this.dataSource.query(
      `SELECT it.unit_cost
       FROM inventory_transactions it
       WHERE it.product_id = $1 
         AND it.warehouse_id = $2 
         AND it.company_id = $3
         AND it.type IN ('in', 'adjustment_in')
         AND it.unit_cost > 0
       ORDER BY it.transaction_date DESC, it.created_at DESC
       LIMIT 1`,
      [dto.product_id, session.warehouse_id, companyId],
    );
    unitCost = parseInt(lastCost?.unit_cost || '0', 10);
  }

  if (unitCost <= 0) {
    // قیمت از products
    const [productCost] = await this.dataSource.query(
      `SELECT cost_price FROM products WHERE id = $1 AND company_id = $2`,
      [dto.product_id, companyId],
    );
    unitCost = parseInt(productCost?.cost_price || '0', 10);
  }

  if (unitCost <= 0 && countedQty > 0) {
    throw new BadRequestException(
      `قیمت تمام‌شده برای کالا مشخص نیست. لطفاً ابتدا cost_price محصول را تنظیم کنید.`,
    );
  }

  // ۴. اگر اختلافی وجود دارد، اصلاحیه ثبت کن
  let journalEntryId = null;
  if (countedQty !== systemQty || dto.is_not_found) {
    const itemsData = [
      {
        product_id: dto.product_id,
        system_qty: systemQty,
        counted_qty: countedQty,
        unit_cost: unitCost, // ارسال قیمت به process_stocktake
      },
    ];

    const rawResult = await this.dataSource.query(
      `SELECT public.process_stocktake($1, $2, $3, $4, $5, $6) AS result`,
      [
        companyId,
        session.warehouse_id,
        new Date().toISOString().split('T')[0],
        userId,
        session.notes || 'انبارگردانی - اصلاح تکی',
        JSON.stringify(itemsData),
      ],
    );

    const result = rawResult[0]?.result;
    const parsed = typeof result === 'string' ? JSON.parse(result) : result;

    if (!parsed?.success) {
      throw new BadRequestException(parsed?.message || 'خطا در ثبت اصلاحیه');
    }
    journalEntryId = parsed.journal_entry_id;
  }

  // ۵. ذخیره آیتم در جلسه
  const item = this.itemRepo.create({
    session_id: sessionId,
    product_id: dto.product_id,
    system_quantity: systemQty,
    unit_cost: unitCost,
    counted_quantity: countedQty,
    is_not_found: dto.is_not_found || false,
    is_skipped: dto.is_skipped || false,
    reason: dto.reason || null,
  });

  const savedItem = await this.itemRepo.save(item);

  return {
    success: true,
    item: {
      id: savedItem.id,
      product_id: savedItem.product_id,
      system_quantity: savedItem.system_quantity,
      unit_cost: savedItem.unit_cost,
      counted_quantity: savedItem.counted_quantity,
      difference: (savedItem.counted_quantity || 0) - savedItem.system_quantity,
      is_skipped: savedItem.is_skipped,
      is_not_found: savedItem.is_not_found,
      reason: savedItem.reason,
      location: savedItem.location,
      image_url: savedItem.image_url,
    },
    journal_entry_id: journalEntryId,
    message: journalEntryId
      ? 'اصلاحیه با موفقیت ثبت شد'
      : 'بدون اختلاف - آیتم ذخیره شد',
  };
}

  async completeSession(sessionId: string) {
    const session = await this.sessionRepo.findOne({
      where: { id: sessionId },
    });
    if (!session) throw new NotFoundException('جلسه یافت نشد');
    session.status = 'completed';
    session.end_date = new Date();
    await this.sessionRepo.save(session);
    return { success: true, message: 'جلسه بسته شد' };
  }

  async getSessionsList(
    companyId: string,
    page: number = 1,
    limit: number = 10,
  ) {
    const skip = (page - 1) * limit;
    const [items, total] = await this.sessionRepo
      .createQueryBuilder('s')
      .where('s.company_id = :companyId', { companyId })
      .andWhere('s.is_enabled = :enabled', { enabled: true })
      .skip(skip)
      .take(limit)
      .getManyAndCount();
    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getSession(sessionId: string) {
    const session = await this.sessionRepo.findOne({
      where: { id: sessionId },
      relations: ['warehouse', 'category', 'items', 'items.product'],
    });

    if (!session) throw new NotFoundException('جلسه یافت نشد');

    const itemsWithDetails = session.items.map((item) => ({
      product_id: item.product_id,
      product_name: item.product?.name || '',
      product_code: item.product?.sku || null,
      system_quantity: item.system_quantity,
      unit_cost: item.unit_cost,
      location: item.location,
      image_url: item.image_url,
      counted_quantity: item.counted_quantity,
      difference: (item.counted_quantity || 0) - item.system_quantity,
      is_skipped: item.is_skipped,
      is_not_found: item.is_not_found,
      reason: item.reason,
      session_id: item.session_id,
    }));

    return {
      id: session.id,
      warehouse_id: session.warehouse_id,
      warehouse_name: session.warehouse?.name || '',
      category_id: session.category_id,
      category_name: session.category?.name || null,
      mode: session.mode,
      status: session.status,
      start_date: session.start_date,
      end_date: session.end_date,
      notes: session.notes,
      items: itemsWithDetails,
      total_items: itemsWithDetails.length,
      counted_items: itemsWithDetails.length, // همه آیتم‌ها در این معماری شمرده شده‌اند
    };
  }

  async updateSessionItem(sessionId: string, dto: UpdateSessionItemDto) {
    const item = await this.itemRepo.findOne({
      where: { session_id: sessionId, product_id: dto.product_id },
    });
    if (!item) throw new NotFoundException('آیتم در این جلسه یافت نشد');
    if (dto.counted_quantity !== undefined) {
      item.counted_quantity = dto.counted_quantity;
      item.is_skipped = false;
      item.is_not_found = false;
    }
    if (dto.is_skipped) {
      item.is_skipped = true;
      item.counted_quantity = null;
    }
    if (dto.is_not_found) {
      item.is_not_found = true;
      item.counted_quantity = 0;
    }
    if (dto.reason !== undefined) item.reason = dto.reason;
    return this.itemRepo.save(item);
  }

  async finalizeSession(companyId: string, userId: string, session_id: string) {
    const session = await this.sessionRepo.findOne({
      where: { id: session_id },
      relations: ['items'],
    });
    if (!session) throw new NotFoundException('جلسه یافت نشد');

    // فقط اقلامی که counted_quantity با system_quantity فرق دارد یا is_not_found=true
    const itemsWithDiff = session.items.filter(
      (i) =>
        (i.counted_quantity !== null &&
          i.counted_quantity != i.system_quantity) ||
        i.is_not_found,
    );

    if (itemsWithDiff.length === 0) {
      // بدون تغییر، فقط جلسه را ببند
      session.status = 'completed';
      session.end_date = new Date();
      await this.sessionRepo.save(session);
      return {
        success: true,
        message: 'جلسه بسته شد (بدون اختلاف)',
        journal_entry_id: null,
      };
    }

    // آماده‌سازی آرایه items
    const itemsData = itemsWithDiff.map((i) => ({
      product_id: i.product_id,
      system_qty: i.system_quantity,
      counted_qty: i.is_not_found ? 0 : i.counted_quantity || 0,
    }));

    const rawResult = await this.dataSource.query(
      `SELECT public.process_stocktake($1, $2, $3, $4, $5, $6) AS result`,
      [
        companyId,
        session.warehouse_id,
        new Date().toISOString().split('T')[0],
        userId,
        session.notes || 'انبارگردانی',
        JSON.stringify(itemsData),
      ],
    );

    const result = rawResult[0]?.result;
    const parsed = typeof result === 'string' ? JSON.parse(result) : result;

    if (!parsed?.success) {
      throw new BadRequestException(
        parsed?.message || 'خطا در ثبت انبارگردانی',
      );
    }

    session.status = 'completed';
    session.end_date = new Date();
    await this.sessionRepo.save(session);

    return parsed;
  }
  async getUserSessions(companyId: string, userId: string) {
    return this.sessionRepo.find({
      where: {
        company_id: companyId,
        created_by: userId,
        status: 'in_progress',
      },
      order: { created_at: 'DESC' },
    });
  }
}
