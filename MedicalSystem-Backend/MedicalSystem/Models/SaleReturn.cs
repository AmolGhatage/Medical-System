namespace MedicalSystem.Models
{
    public class SaleReturn
    {
        public int Id { get; set; }
        public int SaleId { get; set; }
        public int MedicineId { get; set; }
        public int Qty { get; set; }
        public DateTime Date { get; set; } = DateTime.Now;
    }
}