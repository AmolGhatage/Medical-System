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
    [Authorize(Roles = "Admin")]
    public class PurchaseReturnsController : ControllerBase
    {
        private readonly AppDbContext _db;

        public PurchaseReturnsController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _db.PurchaseReturns.ToListAsync());
        }

        [HttpPost]
        public async Task<IActionResult> Add(ReturnDto dto)
        {
            if (dto.Qty <= 0)
                return BadRequest("Qty must be greater than 0");

            var purchase = await _db.Purchases.FindAsync(dto.RefId);
            if (purchase == null)
                return BadRequest("Purchase not found");

            var alreadyReturned = await _db.PurchaseReturns
                .Where(r => r.PurchaseId == purchase.Id)
                .SumAsync(r => (int?)r.Qty) ?? 0;

            if (alreadyReturned + dto.Qty > purchase.Qty)
                return BadRequest("Return qty is more than purchased qty. Purchased: " + purchase.Qty + ", already returned: " + alreadyReturned);

            var med = await _db.Medicines.FindAsync(purchase.MedicineId);
            if (med == null)
                return BadRequest("Medicine not found");

            if (med.CurrentStock < dto.Qty)
                return BadRequest("Not enough stock. Available: " + med.CurrentStock);

            _db.PurchaseReturns.Add(new PurchaseReturn
            {
                PurchaseId = purchase.Id,
                MedicineId = purchase.MedicineId,
                Qty = dto.Qty
            });

            med.CurrentStock -= dto.Qty;
            await _db.SaveChangesAsync();

            return Ok(new { medicine = med.Name, currentStock = med.CurrentStock });
        }
    }
}