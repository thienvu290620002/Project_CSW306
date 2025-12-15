namespace ClinicAppointment.DTOs.MedicalRecords

{
    public class MedicalRecordDto
    {
        public int MedicalRecordId { get; set; }
        public int AppointmentId { get; set; }
        public int DoctorId { get; set; }
        public int PatientId { get; set; }
        public string? Diagnosis { get; set; }
        public string? Prescription { get; set; }
        public string? Notes { get; set; }
        public string Status { get; set; } = default!;
        public DateTime CreatedAt { get; set; }
        public string? PatientName { get; set; }
        public string? DoctorName { get; set; }
    }



}
