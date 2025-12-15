namespace ClinicAppointment.DTOs.PrescriptionDetails
{
    public class PrescriptionDetailsDto
    {
        public int PrescriptionDetailId { get; set; }
        public int? MedicalRecordId { get; set; }
        public int? MedicineId { get; set; }
        public string? MedicineName { get; set; }
        public int Quantity { get; set; }
        public string? Unit { get; set; }
    }






}
