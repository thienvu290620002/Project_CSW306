using System.ComponentModel.DataAnnotations;

namespace ClinicAppointment.Models
{
    public class MedicalRecord
    {
        public int MedicalRecordId { get; set; }
        public int? AppointmentId { get; set; }
        public int? DoctorId { get; set; }
        public int? PatientId { get; set; }

        [MaxLength(1000)]
        public string? Diagnosis { get; set; }

        [MaxLength(2000)]
        public string? Prescription { get; set; }

        [MaxLength(1000)]
        public string? Note { get; set; }

        public string Status { get; set; } = "Pending"; // Pending, Dispensed

        public DateTime CreateAt { get; set; } = DateTime.Now;
        public DateTime UpdateAt { get; set; }

        // Navigation
        public Appointment? Appointment { get; set; }
        public Doctor? Doctor { get; set; }
        public Patient? Patient { get; set; }
        public ICollection<PrescriptionDetails> PrescriptionDetails { get; set; } = new List<PrescriptionDetails>();
    }

}
