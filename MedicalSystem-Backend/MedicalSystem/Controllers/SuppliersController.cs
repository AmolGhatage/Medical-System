
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MedicalSystem.Data;
using MedicalSystem.Models;

namespace MedicalSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SuppliersController : ControllerBase
    {
        private readonly AppDbContext _db;

        public SuppliersController(AppDbContext db)
        {
            _db = db;
        }

        // Admin and User can view suppliers
        [HttpGet]
        [Authorize(Roles = "Admin,User")]
        public async Task<IActionResult> GetAll()
        {
            var suppliers = await _db.Suppliers.ToListAsync();

            return Ok(suppliers);
        }

        // Only Admin can add suppliers
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Add(Supplier s)
        {
            _db.Suppliers.Add(s);

            await _db.SaveChangesAsync();

            return Ok(s);
        }
    }
}
