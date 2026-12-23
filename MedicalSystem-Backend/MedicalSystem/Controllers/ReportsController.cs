
using MedicalSystem.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace MedicalSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ReportsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public ReportsController(AppDbContext db)
        {
            _db = db;
        }

        // STOCK REPORT - ADMIN + USER
        [HttpGet("stock")]
        [Authorize(Roles = "Admin,User")]
        public async Task<IActionResult> Stock()
        {
            var medicines = await _db.Medicines.ToListAsync();

            var purchaseQty = await _db.Purchases
                .GroupBy(p => p.MedicineId)
                .Select(g => new
                {
                    MedicineId = g.Key,
                    Qty = g.Sum(x => x.Qty)
                })
                .ToDictionaryAsync(x => x.MedicineId, x => x.Qty);

            var saleQty = await _db.Sales
                .GroupBy(s => s.MedicineId)
                .Select(g => new
                {
                    MedicineId = g.Key,
                    Qty = g.Sum(x => x.Qty)
                })
                .ToDictionaryAsync(x => x.MedicineId, x => x.Qty);

            var saleReturnQty = await _db.SaleReturns
                .GroupBy(r => r.MedicineId)
                .Select(g => new
                {
                    MedicineId = g.Key,
                    Qty = g.Sum(x => x.Qty)
                })
                .ToDictionaryAsync(x => x.MedicineId, x => x.Qty);

            var purchaseReturnQty = await _db.PurchaseReturns
                .GroupBy(r => r.MedicineId)
                .Select(g => new
                {
                    MedicineId = g.Key,
                    Qty = g.Sum(x => x.Qty)
                })
                .ToDictionaryAsync(x => x.MedicineId, x => x.Qty);

            var list = medicines.Select(m => new
            {
                m.Id,
                m.Name,
                m.Batch,
                m.Expiry,

                PurchaseQty = purchaseQty.GetValueOrDefault(m.Id, 0),
                SaleQty = saleQty.GetValueOrDefault(m.Id, 0),
                SaleReturnQty = saleReturnQty.GetValueOrDefault(m.Id, 0),
                PurchaseReturnQty = purchaseReturnQty.GetValueOrDefault(m.Id, 0),

                m.CurrentStock
            }).ToList();

            return Ok(list);
        }

        // LOW STOCK REPORT - ADMIN ONLY
        [HttpGet("low-stock")]
        [Authorize(Roles = "Admin,User")]
        public async Task<IActionResult> LowStock(int limit = 10)
        {
            var list = await _db.Medicines
                .Where(m => m.CurrentStock < limit)
                .Select(m => new
                {
                    m.Id,
                    m.Name,
                    m.CurrentStock
                })
                .ToListAsync();

            return Ok(list);
        }

        // EXPIRY REPORT - ADMIN ONLY
        [HttpGet("expiry")]
        [Authorize(Roles = "Admin,User")]
        public async Task<IActionResult> Expiry(int days = 90)
        {
            var last = DateTime.Today.AddDays(days);

            var list = await _db.Medicines
                .Where(m => m.Expiry <= last)
                .Select(m => new
                {
                    m.Id,
                    m.Name,
                    m.Batch,
                    m.Expiry,
                    m.CurrentStock
                })
                .ToListAsync();

            return Ok(list);
        }

        // SALE REPORT - ADMIN ONLY
        [HttpGet("sale")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Sale(DateTime? from, DateTime? to)
        {
            var start = (from ?? DateTime.Today.AddDays(-30)).Date;
            var end = (to ?? DateTime.Today).Date.AddDays(1);

            var list = await _db.Sales
                .Where(s => s.Date >= start && s.Date < end)
                .Join(
                    _db.Medicines,
                    s => s.MedicineId,
                    m => m.Id,
                    (s, m) => new
                    {
                        s.Id,
                        s.Date,
                        Medicine = m.Name,
                        s.Qty,
                        s.Rate,
                        Amount = s.Qty * s.Rate,
                        s.SoldBy
                    })
                .ToListAsync();

            return Ok(new
            {
                totalQty = list.Sum(x => x.Qty),
                totalAmount = list.Sum(x => x.Amount),
                items = list
            });
        }

        // PURCHASE REPORT - ADMIN ONLY
        [HttpGet("purchase")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Purchase(DateTime? from, DateTime? to)
        {
            var start = (from ?? DateTime.Today.AddDays(-30)).Date;
            var end = (to ?? DateTime.Today).Date.AddDays(1);

            var purchases = await _db.Purchases
                .Where(p => p.Date >= start && p.Date < end)
                .Join(
                    _db.Medicines,
                    p => p.MedicineId,
                    m => m.Id,
                    (p, m) => new
                    {
                        p.Id,
                        p.Date,
                        p.SupplierId,
                        MedicineId = m.Id,
                        Medicine = m.Name,
                        p.Qty,
                        p.Rate,
                        Amount = p.Qty * p.Rate
                    })
                .Join(
                    _db.Suppliers,
                    p => p.SupplierId,
                    s => s.Id,
                    (p, s) => new
                    {
                        p.Id,
                        p.Date,
                        Supplier = s.Name,
                        p.MedicineId,
                        p.Medicine,
                        p.Qty,
                        p.Rate,
                        p.Amount
                    })
                .ToListAsync();

            var purchaseReturns = await _db.PurchaseReturns
                .Where(r => r.Date >= start && r.Date < end)
                .Join(
                    _db.Purchases,
                    r => r.PurchaseId,
                    p => p.Id,
                    (r, p) => new
                    {
                        ReturnId = r.Id,
                        r.Date,
                        r.PurchaseId,
                        p.SupplierId,
                        p.MedicineId,
                        ReturnQty = r.Qty,
                        p.Rate
                    })
                .Join(
                    _db.Medicines,
                    r => r.MedicineId,
                    m => m.Id,
                    (r, m) => new
                    {
                        r.ReturnId,
                        r.Date,
                        r.PurchaseId,
                        r.SupplierId,
                        Medicine = m.Name,
                        r.ReturnQty,
                        r.Rate,
                        ReturnAmount = r.ReturnQty * r.Rate
                    })
                .Join(
                    _db.Suppliers,
                    r => r.SupplierId,
                    s => s.Id,
                    (r, s) => new
                    {
                        r.ReturnId,
                        r.Date,
                        r.PurchaseId,
                        Supplier = s.Name,
                        r.Medicine,
                        r.ReturnQty,
                        r.Rate,
                        r.ReturnAmount
                    })
                .ToListAsync();

            var totalPurchaseQty = purchases.Sum(x => x.Qty);
            var totalPurchaseAmount = purchases.Sum(x => x.Amount);

            var totalReturnQty = purchaseReturns.Sum(x => x.ReturnQty);
            var totalReturnAmount = purchaseReturns.Sum(x => x.ReturnAmount);

            return Ok(new
            {
                totalPurchaseQty,
                totalPurchaseAmount,

                totalReturnQty,
                totalReturnAmount,

                netQty = totalPurchaseQty - totalReturnQty,
                netAmount = totalPurchaseAmount - totalReturnAmount,

                items = purchases,
                returnItems = purchaseReturns
            });
        }
    }
}
