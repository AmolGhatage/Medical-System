namespace MedicalSystem.DTOs
{
    public class PurchaseDto
    {
        public int SupplierId { get; set; }
        public int MedicineId { get; set; }
        public int Qty { get; set; }
        public decimal Rate { get; set; }
    }
}