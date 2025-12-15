using System.ComponentModel.DataAnnotations;

namespace ClinicAppointment.Models
{
    public class Appointment
    {
        public int AppointmentId { get; set; }
        public int? DoctorId { get; set; }
        public int? PatientId { get; set; }
        public int? ScheduleId { get; set; }

        [Required]
        public DateTime AppointmentTime { get; set; }

        public String Status { get; set; }

        [MaxLength(500)]
        public string? Reason { get; set; }

        public DateTime CreateAt { get; set; }
        public DateTime UpdateAt { get; set; }

        // Navigation
        public Doctor? Doctor { get; set; }
        public Patient? Patient { get; set; }
        public Schedule? Schedule { get; set; }
        public MedicalRecord? MedicalRecord { get; set; }
    }

}
