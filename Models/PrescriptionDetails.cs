namespace ClinicAppointment.Models
{
    public class PrescriptionDetails
    {
        public int PrescriptionDetailId { get; set; }
        public int? MedicalRecordId { get; set; }
        public int? MedicineId { get; set; }
        public int Quantity { get; set; }
        public DateTime CreateAt { get; set; }
        public DateTime UpdateAt { get; set; }

        // Navigation
        public MedicalRecord? MedicalRecord { get; set; }
        public Medicine? Medicine { get; set; }
    }

}
