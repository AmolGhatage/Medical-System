
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MedicalSystem.Data;

namespace MedicalSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DashboardController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
        {
            // Total Medicines
            var totalMedicines = await _context.Medicines.CountAsync();

            // Total Stock Value
            var totalStockValue = await _context.Medicines
                .Select(m => (decimal?)(m.CurrentStock * m.Rate))
                .SumAsync() ?? 0m;

            // Today's Sales
            var today = DateTime.Today;
            var tomorrow = today.AddDays(1);

            var todaySales = await _context.Sales
                .Where(s => s.Date >= today && s.Date < tomorrow)
                .ToListAsync();

            var todaySalesCount = todaySales.Count;
            var todaySalesQty = todaySales.Sum(s => s.Qty);
            var todaySalesAmount = todaySales.Sum(s => s.Qty * s.Rate);

            // Low Stock (less than 10)
            var lowStockCount = await _context.Medicines
                .CountAsync(m => m.CurrentStock > 0 && m.CurrentStock < 10);

            // Out of Stock
            var outOfStockCount = await _context.Medicines
                .CountAsync(m => m.CurrentStock <= 0);

            return Ok(new
            {
                totalMedicines,
                totalStockValue,
                todaySalesCount,
                todaySalesQty,
                todaySalesAmount,
                lowStockCount,
                outOfStockCount
            });
        }
    }
}
