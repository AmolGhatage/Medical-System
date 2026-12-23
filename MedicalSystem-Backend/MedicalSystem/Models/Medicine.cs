namespace MedicalSystem.Models
{
    public class Medicine
    {
        public int Id { get; set; }
        public string Name { get; set; } = "";
        public string Batch { get; set; } = "";
        public DateTime Expiry { get; set; }
        public decimal Rate { get; set; }
        public int CurrentStock { get; set; }
    }
}