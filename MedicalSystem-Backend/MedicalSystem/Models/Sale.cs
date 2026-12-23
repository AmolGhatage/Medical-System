namespace MedicalSystem.Models
{
    public class Sale
    {
        public int Id { get; set; }
        public DateTime Date { get; set; } = DateTime.Now;
        public int MedicineId { get; set; }
        public int Qty { get; set; }
        public decimal Rate { get; set; }
        public string SoldBy { get; set; } = "";
    }
}