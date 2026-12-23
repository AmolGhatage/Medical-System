
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MedicalSystem.Data;
using MedicalSystem.Models;

namespace MedicalSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class MedicinesController : ControllerBase
    {
        private readonly AppDbContext _db;

        public MedicinesController(AppDbContext db)
        {
            _db = db;
        }

        // GET: api/Medicines
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var medicines = await _db.Medicines.ToListAsync();
            return Ok(medicines);
        }

        // GET: api/Medicines/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var medicine = await _db.Medicines.FindAsync(id);

            if (medicine == null)
                return NotFound("Medicine not found");

            return Ok(medicine);
        }

        // POST: api/Medicines
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> Add(Medicine m)
        {
            m.CurrentStock = 0;

            _db.Medicines.Add(m);
            await _db.SaveChangesAsync();

            return Ok(m);
        }

        // PUT: api/Medicines/5
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, Medicine m)
        {
            var medicine = await _db.Medicines.FindAsync(id);

            if (medicine == null)
                return NotFound("Medicine not found");

            medicine.Name = m.Name;
            medicine.Batch = m.Batch;
            medicine.Expiry = m.Expiry;
            medicine.Rate = m.Rate;

            await _db.SaveChangesAsync();

            return Ok(medicine);
        }

        // DELETE: api/Medicines/5
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var medicine = await _db.Medicines.FindAsync(id);

            if (medicine == null)
                return NotFound("Medicine not found");

            _db.Medicines.Remove(medicine);
            await _db.SaveChangesAsync();

            return Ok("Medicine deleted successfully");
        }

        // GET: api/Medicines/search?name=paracetamol
        [HttpGet("search")]
        public async Task<IActionResult> Search(string name)
        {
            var medicines = await _db.Medicines
                .Where(m => m.Name.Contains(name))
                .ToListAsync();

            return Ok(medicines);
        }
    }
}
