import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { DataSource, Repository, SelectQueryBuilder } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { WarehouseReceiptDto } from '../dto/inventoryAction/warehouse-receipt.dto';
import { WarehouseDispatchDto } from '../dto/inventoryAction/warehouse-dispatch.dto';
import { InventoryFilterDto } from '../dto/inventoryAction/inventory-filter.dto';
import { Invoice } from '../../invoices/entities/invoice.entity';
import { InvoiceItem } from '../../invoices/entities/invoice-item.entity';
import { InventoryTransaction } from '../entities/inventory-transaction.entity';
import { InventoryLayer } from '../entities/inventory-layer.entity';
import { StocktakeDto } from '../dto/stockTake/stocktake.dto';
import { StocktakeItemsQueryDto } from '../dto/stockTake/stocktake-items-query.dto';
import { FilterConditionDto, StockInventoryFilterDto } from '../dto/inventoryAction/inventory-stock-filter.dto';

@Injectable()
export class InventoryService {
  private readonly logger = new Logger(InventoryService.name);

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
    @InjectRepository(InvoiceItem)
    private invoiceItemRepository: Repository<InvoiceItem>,
    @InjectRepository(InventoryTransaction)
    private transactionRepository: Repository<InventoryTransaction>,
    @InjectRepository(InventoryLayer)
    private layerRepository: Repository<InventoryLayer>,
  ) {}

  /**
   * رسید به انبار (برای خرید و برگشت از فروش)
   */
  async receiveToWarehouse(
    dto: WarehouseReceiptDto,
    companyId: string,
    userId: string,
  ): Promise<any> {
    this.logger.log(
      `Receiving to warehouse: invoice=${dto.invoice_id}, warehouse=${dto.warehouse_id}`,
    );

    // اعتبارسنجی فاکتور
    const invoice = await this.invoiceRepository.findOne({
      where: { id: dto.invoice_id, company_id: companyId, is_enabled: true },
    });

    if (!invoice) {
      throw new NotFoundException('فاکتور یافت نشد');
    }

    if (!['purchase', 'sale_return'].includes(invoice.type)) {
      throw new BadRequestException(
        'این فاکتور نیاز به رسید انبار ندارد',
      );
    }

    if (invoice.warehouse_status === 'completed') {
      throw new BadRequestException(
        'این فاکتور قبلاً به طور کامل رسید شده است',
      );
    }

    // فراخوانی تابع PostgreSQL
    const payload = {
      invoice_id: dto.invoice_id,
      warehouse_id: dto.warehouse_id,
      receipt_date: dto.receipt_date || new Date().toISOString().split('T')[0],
      received_by: dto.received_by || userId,
      notes: dto.notes,
      items: dto.items,
    };

    const rawResult = await this.dataSource.query(
      `SELECT * FROM process_warehouse_receipt($1::jsonb)`,
      [JSON.stringify(payload)],
    );

    const result = rawResult[0]?.process_warehouse_receipt;
    const parsed = typeof result === 'string' ? JSON.parse(result) : result;

    if (!parsed?.success) {
      throw new BadRequestException(parsed?.message || 'خطا در ثبت رسید انبار');
    }

    return {
      success: true,
      data: parsed,
      message: parsed.message,
    };
  }

  /**
   * حواله از انبار (برای فروش و برگشت از خرید)
   */
  async dispatchFromWarehouse(
    dto: WarehouseDispatchDto,
    companyId: string,
    userId: string,
  ): Promise<any> {
    this.logger.log(
      `Dispatching from warehouse: invoice=${dto.invoice_id}, warehouse=${dto.warehouse_id}`,
    );

    // اعتبارسنجی فاکتور
    const invoice = await this.invoiceRepository.findOne({
      where: { id: dto.invoice_id, company_id: companyId, is_enabled: true },
    });

    if (!invoice) {
      throw new NotFoundException('فاکتور یافت نشد');
    }

    if (!['sale', 'purchase_return'].includes(invoice.type)) {
      throw new BadRequestException(
        'این فاکتور نیاز به حواله انبار ندارد',
      );
    }

    if (invoice.warehouse_status === 'completed') {
      throw new BadRequestException(
        'این فاکتور قبلاً به طور کامل حواله شده است',
      );
    }

    // فراخوانی تابع PostgreSQL
    const payload = {
      invoice_id: dto.invoice_id,
      warehouse_id: dto.warehouse_id,
      dispatch_date:
        dto.dispatch_date || new Date().toISOString().split('T')[0],
      dispatched_by: dto.dispatched_by || userId,
      notes: dto.notes,
      items: dto.items,
    };

    const rawResult = await this.dataSource.query(
      `SELECT * FROM process_warehouse_dispatch($1::jsonb)`,
      [JSON.stringify(payload)],
    );

    const result = rawResult[0]?.process_warehouse_dispatch;
    const parsed = typeof result === 'string' ? JSON.parse(result) : result;

    if (!parsed?.success) {
      throw new BadRequestException(
        parsed?.message || 'خطا در ثبت حواله انبار',
      );
    }

    return {
      success: true,
      data: parsed,
      message: parsed.message,
    };
  }

  /**
   * دریافت موجودی فعلی یک کالا در یک انبار
   */
  async getStockQuantity(
    productId: string,
    warehouseId: string,
    companyId: string,
  ): Promise<{
    product_id: string;
    warehouse_id: string;
    quantity: number;
    value: number;
    layers: any[];
  }> {
    // مجموع باقیمانده در لایه‌ها
    const layers = await this.layerRepository
      .createQueryBuilder('layer')
      .select([
        'layer.id',
        'layer.remaining_quantity',
        'layer.unit_cost',
        'layer.layer_date',
        'layer.is_closed',
      ])
      .where('layer.product_id = :productId', { productId })
      .andWhere('layer.warehouse_id = :warehouseId', { warehouseId })
      .andWhere('layer.company_id = :companyId', { companyId })
      .andWhere('layer.remaining_quantity > 0')
      .andWhere('layer.is_enabled = true')
      .orderBy('layer.layer_date', 'ASC')
      .getMany();

    const totalQuantity = layers.reduce(
      (sum, layer) => sum + Number(layer.remaining_quantity),
      0,
    );
    const totalValue = layers.reduce(
      (sum, layer) =>
        sum + Number(layer.remaining_quantity) * Number(layer.unit_cost),
      0,
    );

    return {
      product_id: productId,
      warehouse_id: warehouseId,
      quantity: totalQuantity,
      value: totalValue,
      layers: layers.map((l) => ({
        layer_id: l.id,
        remaining_quantity: Number(l.remaining_quantity),
        unit_cost: Number(l.unit_cost),
        layer_date: l.layer_date,
        is_closed: l.is_closed,
      })),
    };
  }

  /**
   * گزارش تراکنش‌های انبار
   */
  async getTransactions(
    companyId: string,
    filters: InventoryFilterDto,
  ): Promise<{
    items: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const qb = this.transactionRepository
      .createQueryBuilder('t')
      .where('t.company_id = :companyId', { companyId })
      .andWhere('t.is_enabled = true');

    if (filters.product_id) {
      qb.andWhere('t.product_id = :productId', {
        productId: filters.product_id,
      });
    }

    if (filters.warehouse_id) {
      qb.andWhere('t.warehouse_id = :warehouseId', {
        warehouseId: filters.warehouse_id,
      });
    }

    if (filters.type) {
      qb.andWhere('t.type = :type', { type: filters.type });
    }

    if (filters.reference_type) {
      qb.andWhere('t.reference_type = :refType', {
        refType: filters.reference_type,
      });
    }

    if (filters.from_date) {
      qb.andWhere('t.transaction_date >= :fromDate', {
        fromDate: filters.from_date,
      });
    }

    if (filters.to_date) {
      qb.andWhere('t.transaction_date <= :toDate', {
        toDate: filters.to_date,
      });
    }

    // مرتب‌سازی
    const sortBy = filters.sort_by || 'transaction_date';
    const sortOrder = filters.sort_order || 'DESC';
    qb.orderBy(`t.${sortBy}`, sortOrder);

    // صفحه‌بندی
    const page = filters.page || 1;
    const limit = filters.limit || 20;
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

  /**
   * گزارش کاردکس کالا
   */
  async getStockCard(
    productId: string,
    warehouseId: string,
    companyId: string,
    fromDate?: string,
    toDate?: string,
  ): Promise<any[]> {
    const qb = this.transactionRepository
      .createQueryBuilder('t')
      .where('t.product_id = :productId', { productId })
      .andWhere('t.warehouse_id = :warehouseId', { warehouseId })
      .andWhere('t.company_id = :companyId', { companyId })
      .andWhere('t.is_enabled = true')
      .orderBy('t.transaction_date', 'ASC')
      .addOrderBy('t.created_at', 'ASC');

    if (fromDate) {
      qb.andWhere('t.transaction_date >= :fromDate', { fromDate });
    }

    if (toDate) {
      qb.andWhere('t.transaction_date <= :toDate', { toDate });
    }

    const transactions = await qb.getMany();

    // محاسبه موجودی بعد از هر تراکنش
    let runningBalance = 0;
    return transactions.map((t) => {
      if (['in', 'transfer_in', 'adjustment_in'].includes(t.type)) {
        runningBalance += Number(t.quantity);
      } else {
        runningBalance -= Number(t.quantity);
      }

      return {
        id: t.id,
        date: t.transaction_date,
        type: t.type,
        quantity: Number(t.quantity),
        unit_cost: Number(t.unit_cost),
        total_cost: Number(t.quantity) * Number(t.unit_cost),
        reference_type: t.reference_type,
        reference_id: t.reference_id,
        notes: t.notes,
        balance: runningBalance,
      };
    });
  }

  /**
   * دریافت وضعیت انبار یک فاکتور
   */
  async getInvoiceWarehouseStatus(
    invoiceId: string,
    companyId: string,
  ): Promise<any> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id: invoiceId, company_id: companyId, is_enabled: true },
    });

    if (!invoice) {
      throw new NotFoundException('فاکتور یافت نشد');
    }

    const items = await this.invoiceItemRepository.find({
      where: { invoice_id: invoiceId, is_enabled: true },
    });

    return {
      invoice_id: invoice.id,
      invoice_number: invoice.invoice_number,
      type: invoice.type,
      warehouse_status: invoice.warehouse_status,
      warehouse_date: invoice.warehouse_date,
      items: items.map((item) => ({
        item_id: item.id,
        product_id: item.product_id,
        description: item.description,
        ordered_quantity: Number(item.quantity),
        processed_quantity: Number(item.warehouse_processed_qty),
        remaining_quantity:
          Number(item.quantity) - Number(item.warehouse_processed_qty),
        warehouse_status: item.warehouse_status,
        warehouse_notes: item.warehouse_notes,
      })),
    };
  }

  /**
   * بررسی موجودی قبل از خروج (اعتبارسنجی)
   */
  async validateStockAvailability(
    productId: string,
    warehouseId: string,
    companyId: string,
    requestedQuantity: number,
  ): Promise<{
    available: boolean;
    available_quantity: number;
    shortage: number;
  }> {
    const stock = await this.getStockQuantity(
      productId,
      warehouseId,
      companyId,
    );

    const available = stock.quantity >= requestedQuantity;

    return {
      available,
      available_quantity: stock.quantity,
      shortage: available ? 0 : requestedQuantity - stock.quantity,
    };
  }
 


 async getStockListWithFilters(
  companyId: string,
  filters: StockInventoryFilterDto,
  page: number = 1,
  limit: number = 20,
) {
  // زیرکوئری برای جمع‌بندی لایه‌های باز (is_closed = false)
  const stockAgg = this.dataSource
    .createQueryBuilder()
    .subQuery()
    .select('il.product_id', 'product_id')
    .addSelect('il.warehouse_id', 'warehouse_id')
    .addSelect('SUM(il.remaining_quantity)', 'quantity')
    .addSelect(
      `CASE WHEN SUM(il.remaining_quantity) = 0 THEN 0
            ELSE ROUND(SUM(il.remaining_quantity * il.unit_cost) / SUM(il.remaining_quantity))
       END`,
      'average_cost',
    )
    .addSelect('SUM(il.remaining_quantity * il.unit_cost)', 'total_value')
    .from('inventory_layers', 'il')
    .where('il.company_id = :companyId', { companyId })
    .andWhere('il.is_enabled = true')
    .andWhere('il.remaining_quantity > 0')
    .andWhere('il.is_closed = false')   // ✅ مهم برای جلوگیری از جمع لایه‌های بسته
    .groupBy('il.product_id, il.warehouse_id')
    .getQuery();

  const qb = this.dataSource
    .createQueryBuilder()
    .select('p.id', 'product_id')
    .addSelect('p.name', 'product_name')
    .addSelect('p.sku', 'sku')
    .addSelect('p.barcode', 'barcode')
    .addSelect('COALESCE(p.tafzil_code, t.code)', 'tafzil_code')
    .addSelect('pc.name', 'category_name')
    .addSelect('w.id', 'warehouse_id')
    .addSelect('w.name', 'warehouse_name')
    .addSelect('COALESCE(st.quantity, 0)', 'quantity')
    .addSelect('COALESCE(st.average_cost, 0)', 'average_cost')
    .addSelect('COALESCE(st.total_value, 0)', 'total_value')
    .from('products', 'p')
     .innerJoin('warehouses', 'w', '1=1')
    .leftJoin(`(${stockAgg})`, 'st', 'st.product_id = p.id AND st.warehouse_id = w.id')
    .leftJoin('product_categories', 'pc', 'pc.id = p.category_id')
    .leftJoin('tafzils', 't', 't.id = p.tafzil_id')
    .where('p.company_id = :companyId', { companyId })
    .andWhere('p.is_enabled = true')
    .andWhere('w.company_id = :companyId', { companyId })
    .andWhere('w.is_enabled = true');

  // اعمال فیلترهای غیر تجمیعی
  this.applyNonAggregatedFilters(qb, filters);

  // اعمال فیلترهای روی فیلدهای محاسباتی
  this.applyAggregatedFilters(qb, filters);

  // صفحه‌بندی
  const totalResult = await qb.clone().getRawMany();
  const total = totalResult.length;
  qb.offset((page - 1) * limit).limit(limit);

  const items = await qb.getRawMany();

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

  private applyNonAggregatedFilters(qb: SelectQueryBuilder<any>, filters: StockInventoryFilterDto) {
    const nonAggFields = [
      { key: 'product_name', field: 'p.name' },
      { key: 'sku', field: 'p.sku' },
      { key: 'barcode', field: 'p.barcode' },
      { key: 'tafzil_code', field: 'COALESCE(p.tafzil_code, t.code)' },
      { key: 'category_name', field: 'pc.name' },
      { key: 'warehouse_name', field: 'w.name' },
    ];

    for (const nf of nonAggFields) {
      const conditions = filters[nf.key];
      if (conditions && conditions.length > 0) {
        this.applyFilterCondition(qb, nf.field, conditions, nf.key);
      }
    }
  }

  private applyAggregatedFilters(qb: SelectQueryBuilder<any>, filters: StockInventoryFilterDto) {
    const aggFields = [
      { key: 'quantity', expr: 'COALESCE(SUM(il.remaining_quantity), 0)' },
      { key: 'average_cost', expr: `CASE WHEN COALESCE(SUM(il.remaining_quantity), 0) = 0 THEN 0
              ELSE ROUND(SUM(il.remaining_quantity * il.unit_cost) / SUM(il.remaining_quantity)) END` },
      { key: 'total_value', expr: 'COALESCE(SUM(il.remaining_quantity * il.unit_cost), 0)' },
    ];

    for (const af of aggFields) {
      const conditions = filters[af.key];
      if (conditions && conditions.length > 0) {
        // استفاده از HAVING
        this.applyFilterCondition(qb, af.expr, conditions, af.key, true);
      }
    }
  }

  private applyFilterCondition(
    qb: SelectQueryBuilder<any>,
    fieldExpr: string,
    conditions: FilterConditionDto[],
    paramPrefix: string,
    useHaving: boolean = false,
  ) {
    for (let i = 0; i < conditions.length; i++) {
      const cond = conditions[i];
      const operation = cond.operation?.toLowerCase() || 'contains';
      const paramName = `${paramPrefix}_${i}`;
      const clause = useHaving ? 'having' : 'andWhere';

      switch (operation) {
        case 'شامل':
          qb[clause](`${fieldExpr} ILIKE :${paramName}`, { [paramName]: `%${cond.value}%` });
          break;
        case 'برابر':
          qb[clause](`${fieldExpr} = :${paramName}`, { [paramName]: cond.value });
          break;
        case 'شروع با':
          qb[clause](`${fieldExpr} ILIKE :${paramName}`, { [paramName]: `${cond.value}%` });
          break;
        case 'انتها با':
          qb[clause](`${fieldExpr} ILIKE :${paramName}`, { [paramName]: `%${cond.value}` });
          break;
        case 'بزرگتر از':
          qb[clause](`${fieldExpr} > :${paramName}`, { [paramName]: cond.value });
          break;
        case 'کوچکتر از':
          qb[clause](`${fieldExpr} < :${paramName}`, { [paramName]: cond.value });
          break;
        case 'بین':
          if (cond.value2 !== undefined) {
            qb[clause](`${fieldExpr} BETWEEN :${paramName}_start AND :${paramName}_end`, {
              [`${paramName}_start`]: cond.value,
              [`${paramName}_end`]: cond.value2,
            });
          }
          break;
        case 'در':
          const values = String(cond.value).split(',');
          qb[clause](`${fieldExpr} IN (:...${paramName})`, { [paramName]: values });
          break;
        default:
          qb[clause](`${fieldExpr} ILIKE :${paramName}`, { [paramName]: `%${cond.value}%` });
      }
    }
  }
async getStocktakeItems(companyId: string, query: StocktakeItemsQueryDto) {
  const { warehouse_id, category_id } = query;
  return this.dataSource.query(
    `SELECT * FROM public.get_stocktake_items($1, $2, $3)`,
    [companyId, warehouse_id, category_id || null],
  );
}
 async processStocktake(
    companyId: string,
    userId: string,
    dto: StocktakeDto,
  ) {
    // فراخوانی مستقیم تابع PostgreSQL
    const rawResult = await this.dataSource.query(
      `SELECT public.process_stocktake($1, $2, $3, $4, $5, $6) AS result`,
      [
        companyId,
        dto.warehouse_id,
        dto.date, // تاریخ به صورت string 'YYYY-MM-DD'
        userId,
        dto.notes || null,
        JSON.stringify(dto.items), // آرایه items به jsonb
      ],
    );

    const result = rawResult[0]?.result;
    const parsed = typeof result === 'string' ? JSON.parse(result) : result;

    if (!parsed?.success) {
      throw new BadRequestException(
        parsed?.message || 'خطا در ثبت انبارگردانی',
      );
    }

    // خروجی برای فرانت‌اند
    return {
      success: true,
      journalEntryId: parsed.journal_entry_id,
      entryNumber: parsed.entry_number,
      message: parsed.message,
    };
  }
}