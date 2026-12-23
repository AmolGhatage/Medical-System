namespace MedicalSystem.Models
{
    public class Purchase
    {
        public int Id { get; set; }
        public int SupplierId { get; set; }
        public DateTime Date { get; set; } = DateTime.Now;
        public int MedicineId { get; set; }
        public int Qty { get; set; }
        public decimal Rate { get; set; }
    }
}