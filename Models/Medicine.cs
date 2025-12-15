using System.ComponentModel.DataAnnotations;

namespace ClinicAppointment.Models
{
    public class Medicine
    {
        public int MedicineId { get; set; }

        [Required]
        [MaxLength(200)]
        public string? MedicineName { get; set; }

        [MaxLength(1000)]
        public string? Description { get; set; }

        [Required]
        [Range(0, int.MaxValue, ErrorMessage = "Quantity must be non-negative")]
        public int Quantity { get; set; }

        [MaxLength(500)]
        public string? Image { get; set; }

        public DateTime? CreateAt { get; set; }
        public DateTime? UpdateAt { get; set; }

        public ICollection<PrescriptionDetails> PrescriptionDetails { get; set; } = new List<PrescriptionDetails>();
    }
}
