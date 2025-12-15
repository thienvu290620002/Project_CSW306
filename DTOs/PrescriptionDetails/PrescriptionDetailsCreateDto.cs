namespace ClinicAppointment.DTOs.PrescriptionDetails
{
    public class PrescriptionDetailsCreateDto
    {
        public int MedicalRecordId { get; set; }
        public int MedicineId { get; set; }
        public int Quantity { get; set; }
    }
}
