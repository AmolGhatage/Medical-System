using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MedicalSystem.Data;
using MedicalSystem.DTOs;
using MedicalSystem.Models;

namespace MedicalSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin,User")]
    public class SaleReturnsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public SaleReturnsController(AppDbContext db)
        {
            _db = db;
        }

        // GET: api/SaleReturns
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var saleReturns = await _db.SaleReturns
                .OrderByDescending(r => r.Id)
                .ToListAsync();

            return Ok(saleReturns);
        }

        // POST: api/SaleReturns
        [HttpPost]
        public async Task<IActionResult> Add(ReturnDto dto)
        {
            if (dto.Qty <= 0)
                return BadRequest("Qty must be greater than 0");

            var sale = await _db.Sales.FindAsync(dto.RefId);

            if (sale == null)
                return BadRequest("Sale not found");

            var alreadyReturned = await _db.SaleReturns
                .Where(r => r.SaleId == sale.Id)
                .SumAsync(r => (int?)r.Qty) ?? 0;

            if (alreadyReturned + dto.Qty > sale.Qty)
            {
                return BadRequest(
                    "Return qty is more than sold qty. Sold: "
                    + sale.Qty
                    + ", already returned: "
                    + alreadyReturned
                );
            }

            var med = await _db.Medicines.FindAsync(sale.MedicineId);

            if (med == null)
                return BadRequest("Medicine not found");

            var saleReturn = new SaleReturn
            {
                SaleId = sale.Id,
                MedicineId = sale.MedicineId,
                Qty = dto.Qty
            };

            _db.SaleReturns.Add(saleReturn);

            // Add returned quantity back to medicine stock
            med.CurrentStock += dto.Qty;

            await _db.SaveChangesAsync();

            return Ok(new
            {
                message = "Sale Return successful",
                medicine = med.Name,
                currentStock = med.CurrentStock
            });
        }
    }
}