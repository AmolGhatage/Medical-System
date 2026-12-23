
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
    public class SalesController : ControllerBase
    {
        private readonly AppDbContext _db;

        public SalesController(AppDbContext db)
        {
            _db = db;
        }

        // Admin and User can view sales
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _db.Sales.ToListAsync());
        }

        // Admin and User can add sales
        [HttpPost]
        public async Task<IActionResult> Add(SaleDto dto)
        {
            if (dto.Qty <= 0)
                return BadRequest("Qty must be greater than 0");

            var med = await _db.Medicines.FindAsync(dto.MedicineId);

            if (med == null)
                return BadRequest("Medicine not found");

            if (med.Expiry < DateTime.Today)
                return BadRequest("Medicine is expired");

            if (med.CurrentStock < dto.Qty)
                return BadRequest("Not enough stock. Available: " + med.CurrentStock);

            _db.Sales.Add(new Sale
            {
                MedicineId = dto.MedicineId,
                Qty = dto.Qty,
                Rate = med.Rate,
                SoldBy = User.Identity?.Name ?? ""
            });

            med.CurrentStock -= dto.Qty;

            await _db.SaveChangesAsync();

            return Ok(new
            {
                medicine = med.Name,
                currentStock = med.CurrentStock
            });
        }
    }
}
