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
    public class PurchasesController : ControllerBase
    {
        private readonly AppDbContext _db;

        public PurchasesController(AppDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _db.Purchases.ToListAsync());
        }

        [HttpPost]
        public async Task<IActionResult> Add(PurchaseDto dto)
        {
            if (dto.Qty <= 0)
                return BadRequest("Qty must be greater than 0");

            var med = await _db.Medicines.FindAsync(dto.MedicineId);
            if (med == null)
                return BadRequest("Medicine not found");

            var sup = await _db.Suppliers.FindAsync(dto.SupplierId);
            if (sup == null)
                return BadRequest("Supplier not found");

            _db.Purchases.Add(new Purchase
            {
                SupplierId = dto.SupplierId,
                MedicineId = dto.MedicineId,
                Qty = dto.Qty,
                Rate = dto.Rate
            });

            med.CurrentStock += dto.Qty;
            await _db.SaveChangesAsync();

            return Ok(new { medicine = med.Name, currentStock = med.CurrentStock });
        }
    }
}