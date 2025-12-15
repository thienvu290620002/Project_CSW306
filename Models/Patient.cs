using System.ComponentModel.DataAnnotations;

namespace ClinicAppointment.Models
{
    public class Patient
    {
        public int PatientId { get; set; }
        public int? UserId { get; set; }
        public DateTime? Dob { get; set; }

        [MaxLength(500)]
        public string? Address { get; set; }

        public DateTime CreateAt { get; set; }
        public DateTime UpdateAt { get; set; }

        // Navigation
        public User? User { get; set; }
        public ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
    }

}
