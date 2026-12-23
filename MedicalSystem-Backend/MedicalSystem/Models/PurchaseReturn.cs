namespace MedicalSystem.Models
{
    public class PurchaseReturn
    {
        public int Id { get; set; }
        public int PurchaseId { get; set; }
        public int MedicineId { get; set; }
        public int Qty { get; set; }
        public DateTime Date { get; set; } = DateTime.Now;
    }
}